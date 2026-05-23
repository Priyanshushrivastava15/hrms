// server/auth/routes.js

import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import db from '../db/index.js';
import { authenticate } from './middleware.js';

const router = express.Router();

// Helper to extract 10-digit phone number
const cleanPhone = (phoneStr) => {
  if (!phoneStr) return '';
  const digits = phoneStr.replace(/\D/g, '');
  return digits.slice(-10);
};

// Login route - validates admin credentials and employee credentials
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminEmail || !adminPasswordHash || !jwtSecret) {
    return res.status(500).json({ error: 'Auth configuration missing' });
  }

  // 1. Check Super Admin Login
  if (email === adminEmail) {
    const passwordMatch = await bcrypt.compare(password, adminPasswordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // Payload includes role and companyId (admin can access all)
    const payload = {
      sub: email,
      role: 'Super Admin',
      companyId: '*',
      email,
    };

    const token = jwt.sign(payload, jwtSecret, { expiresIn: '2h' });
    return res.json({ token });
  }

  // 2. Check Employee Login
  try {
    const result = await db.query(
      "SELECT * FROM employees WHERE data->>'email' = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email' });
    }

    const employeeRow = result.rows[0];
    const employeeData = typeof employeeRow.data === 'string' ? JSON.parse(employeeRow.data) : employeeRow.data;

    let passwordMatch = false;
    let forceChangePassword = employeeData.mustChangePassword;

    if (employeeData.passwordHash) {
      passwordMatch = await bcrypt.compare(password, employeeData.passwordHash);
    } else {
      // Fallback to 10-digit phone number if no passwordHash exists yet
      const defaultPass = cleanPhone(employeeData.phone);
      if (defaultPass && password === defaultPass) {
        passwordMatch = true;
        forceChangePassword = true; // Force password change since they used the default phone number
      }
    }

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const payload = {
      sub: employeeData.id,
      role: employeeData.role,
      companyId: employeeData.companyId,
      email: employeeData.email,
      mustChangePassword: forceChangePassword || false
    };

    const token = jwt.sign(payload, jwtSecret, { expiresIn: '2h' });
    return res.json({
      token,
      mustChangePassword: forceChangePassword || false,
      user: {
        id: employeeData.id,
        firstName: employeeData.firstName,
        lastName: employeeData.lastName,
        email: employeeData.email,
        role: employeeData.role,
        companyId: employeeData.companyId
      }
    });
  } catch (err) {
    console.error('Error during employee login:', err);
    return res.status(500).json({ error: err.message });
  }
});

// Change password route
router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const employeeId = req.user.id;
    const result = await db.query(
      "SELECT * FROM employees WHERE id = $1",
      [employeeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const employeeRow = result.rows[0];
    const employeeData = typeof employeeRow.data === 'string' ? JSON.parse(employeeRow.data) : employeeRow.data;

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    employeeData.passwordHash = passwordHash;
    employeeData.mustChangePassword = false;

    await db.query(
      "UPDATE employees SET data = $1 WHERE id = $2",
      [JSON.stringify(employeeData), employeeId]
    );

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Error changing password:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
