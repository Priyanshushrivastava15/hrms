import React, { useState, useRef, useEffect } from 'react';
import { useSession } from '../context/SessionContext';
import { useLeaves } from '../context/LeaveContext';
import { useAssets } from '../context/AssetContext';
import { useHelpdesk } from '../context/HelpdeskContext';
import { useAudits } from '../context/AuditContext';
import { useEmployees } from '../context/EmployeeContext';
import {
  MessageSquare,
  Send,
  X,
  Bot,
  Sparkles,
  ArrowRight,
  Calendar,
  Ticket,
  FileText,
  CreditCard,
  Laptop,
  Activity,
  UserCheck
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

interface Message {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  actions?: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  }>;
}

export const AIChatbot: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentRole, selectedCompany } = useSession();
  const { leaveBalances } = useLeaves();
  const { assets } = useAssets();
  const { tickets, createTicket } = useHelpdesk();
  const { auditLogs } = useAudits();
  const { employees } = useEmployees();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          sender: 'bot',
          text: `Hello ${currentUser.firstName}! I am your **Enterprise HR Assistant**. How can I help you manage your HR operations today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: getQuickActions()
        }
      ]);
    }
  }, [currentUser]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getQuickActions = () => {
    const actions = [
      {
        label: 'Check My Leave Balances',
        onClick: () => handleSend('Check my leave balances'),
        icon: <Calendar size={13} className="text-emerald-500" />
      },
      {
        label: 'Raise a Support Ticket',
        onClick: () => handleSend('Raise a support ticket'),
        icon: <Ticket size={13} className="text-amber-500" />
      },
      {
        label: 'Check My Allocated Assets',
        onClick: () => handleSend('Show my allocated assets'),
        icon: <Laptop size={13} className="text-blue-500" />
      }
    ];

    if (['Super Admin', 'HR Admin'].includes(currentRole)) {
      actions.push({
        label: 'Draft HR Letters',
        onClick: () => handleSend('Draft an offer letter'),
        icon: <FileText size={13} className="text-indigo-500" />
      });
      actions.push({
        label: 'Run Core Company Audit Logs',
        onClick: () => handleSend('Show recent audit logs'),
        icon: <Activity size={13} className="text-rose-500" />
      });
    }

    if (['Super Admin', 'Payroll Admin', 'HR Admin'].includes(currentRole)) {
      actions.push({
        label: 'Process Vortex Payroll',
        onClick: () => handleSend('Open Payroll Engine'),
        icon: <CreditCard size={13} className="text-violet-500" />
      });
    }

    return actions;
  };

  const parseMessage = (text: string) => {
    const lower = text.toLowerCase();
    const botResponse: Message = {
      sender: 'bot',
      text: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // 1. LEAVE BALANCES QUERY
    if (lower.includes('leave') || lower.includes('balance') || lower.includes('cl') || lower.includes('sl') || lower.includes('el')) {
      const bal = leaveBalances.find(b => b.employeeId === currentUser.id);
      if (bal) {
        botResponse.text = `### Your Current Leave Balances:
- **Casual Leave (CL):** ${bal.CL} Days remaining
- **Sick Leave (SL):** ${bal.SL} Days remaining
- **Earned Leave (EL):** ${bal.EL} Days remaining

*Note: Leaves are dynamically updated in real-time. Would you like me to open the Leave Policy center to apply?*`;
        botResponse.actions = [
          {
            label: 'Apply for Leave Now',
            onClick: () => {
              navigate('/leaves');
              setIsOpen(false);
            },
            icon: <Calendar size={13} />
          }
        ];
      } else {
        botResponse.text = `I couldn't find your specific leave records in the system. Would you like to check the main Leaves module?`;
        botResponse.actions = [
          {
            label: 'Open Leaves Policy',
            onClick: () => {
              navigate('/leaves');
              setIsOpen(false);
            }
          }
        ];
      }
    }
    
    // 2. HELPDECK TICKET CREATION
    else if (lower.includes('ticket') || lower.includes('raise') || lower.includes('grievance') || lower.includes('issue') || lower.includes('broken') || lower.includes('repair')) {
      if (lower.includes('laptop') || lower.includes('mouse') || lower.includes('keyboard') || lower.includes('screen') || lower.includes('overheat') || lower.includes('hardware') || lower.includes('slow') || lower.includes('wifi') || lower.includes('internet')) {
        // Auto create IT support ticket
        const subject = text.replace(/raise/i, '').replace(/ticket/i, '').replace(/issue/i, '').trim() || 'Hardware Support Needed';
        createTicket(subject, `Ticket auto-raised via AI chat by ${currentUser.firstName} ${currentUser.lastName}. Details: "${text}"`, 'IT Support', 'High');
        botResponse.text = `### 🎫 Support Ticket Opened Successfully!
I have automatically generated a **High Priority IT Hardware Support Ticket** under your name.

* **Subject:** "${subject}"
* **Category:** IT Hardware Support
* **Status:** Open & Assigned

Our support representatives will update you shortly inside the Helpdesk Panel.`;
        botResponse.actions = [
          {
            label: 'Open Helpdesk Ticketing',
            onClick: () => {
              navigate('/helpdesk');
              setIsOpen(false);
            },
            icon: <Ticket size={13} />
          }
        ];
      } else {
        // Offer general support ticket creation
        botResponse.text = `Would you like me to open the **Ticketing & Helpdesk Portal** so you can draft or track grievances? Or I can raise a high-priority IT ticket right now.`;
        botResponse.actions = [
          {
            label: 'Raise IT Support Ticket',
            onClick: () => {
              createTicket('Urgent Support Request', 'Raised via AI chat. Requesting technical help.', 'IT Support', 'High');
              // Append a success note
              setMessages(prev => [
                ...prev,
                {
                  sender: 'bot',
                  text: '🎫 **IT Ticket Created:** "Urgent Support Request" has been added to your dashboard.',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ]);
            }
          },
          {
            label: 'Open Helpdesk Portal',
            onClick: () => {
              navigate('/helpdesk');
              setIsOpen(false);
            },
            icon: <Ticket size={13} />
          }
        ];
      }
    }

    // 3. PAYSLIP / PAYROLL ENGINE
    else if (lower.includes('payslip') || lower.includes('salary') || lower.includes('payroll') || lower.includes('pay') || lower.includes('tax') || lower.includes('bonus')) {
      const basic = currentUser.salary.basic;
      const HRA = currentUser.salary.hra;
      const SA = currentUser.salary.specialAllowance;
      const gross = basic + HRA + SA + (currentUser.salary.otherAllowances || 0);

      botResponse.text = `### 💳 Salary & Payslip Details:
Your active compensation breakdown for **${selectedCompany.name}** is as follows:
- **Monthly Gross Salary:** ₹${gross.toLocaleString()}
- **Basic Pay:** ₹${basic.toLocaleString()}
- **HRA Component:** ₹${HRA.toLocaleString()}
- **Special Allowance:** ₹${SA.toLocaleString()}

*Statutory contributions (Provident Fund, ESIC, Professional Tax, TDS) are dynamically processed inside the Payroll Engine.*`;
      
      const actions = [];
      if (['Super Admin', 'Payroll Admin', 'HR Admin'].includes(currentRole)) {
        actions.push({
          label: 'Open Payroll Engine',
          onClick: () => {
            navigate('/payroll');
            setIsOpen(false);
          },
          icon: <CreditCard size={13} />
        });
      } else {
        actions.push({
          label: 'View ESS Payslips',
          onClick: () => {
            navigate('/payroll');
            setIsOpen(false);
          },
          icon: <CreditCard size={13} />
        });
      }
      botResponse.actions = actions;
    }

    // 4. LETTERS GENERATION
    else if (lower.includes('letter') || lower.includes('offer') || lower.includes('confirm') || lower.includes('reliev') || lower.includes('warning') || lower.includes('annexure')) {
      botResponse.text = `I can direct you to the **Printable Corporate Letters Engine**, where you can generate professional PDFs with customizable parameters for Offer Letters, Warning Letters, Job Confirmations, and Relieving Letters!`;
      botResponse.actions = [
        {
          label: 'Open Letters Module',
          onClick: () => {
            navigate('/letters');
            setIsOpen(false);
          },
          icon: <FileText size={13} />
        }
      ];
    }

    // 5. ASSET DIRECTORY
    else if (lower.includes('asset') || lower.includes('device') || lower.includes('hardware') || lower.includes('laptop') || lower.includes('mouse') || lower.includes('keyboard')) {
      const myAssets = assets.filter(a => a.employeeId === currentUser.id);
      if (myAssets.length > 0) {
        botResponse.text = `### 💻 Assets Allocated to You:
${myAssets.map((a, idx) => `${idx + 1}. **${a.name}** (${a.category}) - S/N: \`${a.serialNumber}\` (Issued on: ${a.allocationDate || 'N/A'})`).join('\n')}

*If you are experiencing hardware failures or want to request/return items, please navigate to the Asset module or raise a Support ticket.*`;
        botResponse.actions = [
          {
            label: 'View Asset Directory',
            onClick: () => {
              navigate('/assets');
              setIsOpen(false);
            },
            icon: <Laptop size={13} />
          }
        ];
      } else {
        botResponse.text = `You currently have **0 assets** allocated under your name. Would you like to check the global inventory?`;
        botResponse.actions = [
          {
            label: 'View Global Assets',
            onClick: () => {
              navigate('/assets');
              setIsOpen(false);
            },
            icon: <Laptop size={13} />
          }
        ];
      }
    }

    // 6. ONBOARDING
    else if (lower.includes('onboard') || lower.includes('hire') || lower.includes('new hire') || lower.includes('recruit') || lower.includes('aadhaar') || lower.includes('pan')) {
      if (['Super Admin', 'HR Admin'].includes(currentRole)) {
        botResponse.text = `### 🤝 Onboarding & KYC Dashboard
You are logged in with Administrative rights. You can onboard new employees, trigger welcoming invites, verify Aadhaar/PAN details via real-time API simulation, and verify pre-joining document checklists.`;
        botResponse.actions = [
          {
            label: 'Open Onboarding Dashboard',
            onClick: () => {
              navigate('/onboarding');
              setIsOpen(false);
            },
            icon: <UserCheck size={13} />
          }
        ];
      } else {
        botResponse.text = `The **Onboarding Dashboard & KYC Validators** require **HR Admin** or **Super Admin** authorization levels. Please contact your IT administrator if you require this privilege level.`;
      }
    }

    // 7. AUDIT LOGS & COMPLIANCE
    else if (lower.includes('audit') || lower.includes('log') || lower.includes('history') || lower.includes('action') || lower.includes('compliance')) {
      if (['Super Admin', 'HR Admin', 'Payroll Admin'].includes(currentRole)) {
        const lastThree = auditLogs.slice(0, 3);
        botResponse.text = `### 🛡️ Recent Administrative Logs:
${lastThree.map((log, idx) => `${idx + 1}. **[${log.module}]** ${log.action} *(by ${log.employeeName} at ${new Date(log.timestamp).toLocaleTimeString()})*`).join('\n')}

*For full statutory compliance, EPF ECR downloads, and state slabs, please open the Compliance & Logs panel.*`;
        botResponse.actions = [
          {
            label: 'Open Compliance Logs',
            onClick: () => {
              navigate('/compliance');
              setIsOpen(false);
            },
            icon: <Activity size={13} />
          }
        ];
      } else {
        botResponse.text = `Audit history records are protected. Please swap your preview role to **Super Admin** or **HR Admin** to inspect the enterprise ledger.`;
      }
    }

    // 8. CONFIGS / MASTER SETUP
    else if (lower.includes('config') || lower.includes('setting') || lower.includes('master') || lower.includes('setup') || lower.includes('shift') || lower.includes('department')) {
      if (['Super Admin', 'HR Admin'].includes(currentRole)) {
        botResponse.text = `I can help you adjust the **Enterprise Configurations**. You can set default sandbox parameters, add new departments, create custom shift rosters (Morning/Night/Biometric parameters), or completely reseed the database.`;
        botResponse.actions = [
          {
            label: 'Open Configs Panel',
            onClick: () => {
              navigate('/settings');
              setIsOpen(false);
            },
            icon: <ArrowRight size={13} />
          }
        ];
      } else {
        botResponse.text = `Settings configurations require executive HR roles. Please login with administrative credentials to manage system policy rules.`;
      }
    }

    // 9. GENERAL SEARCH OR INFO GREETING
    else {
      botResponse.text = `I parsed your input: *"${text}"*

I can automatically check your **leave balances**, fetch **salary details**, list **allocated hardware**, register **IT support tickets**, draft **HR letters**, or search the **audit ledger**. 

Could you clarify which enterprise action you'd like to perform? Or choose one of the quick items below:`;
      botResponse.actions = getQuickActions();
    }

    return botResponse;
  };

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg: Message = {
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI thinking and reply
    setTimeout(() => {
      const response = parseMessage(text);
      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 850);
  };

  return (
    <>
      {/* FLOAT BUTTON */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 right-6 z-40 p-4 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-white shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 group animate-pulse-border border-2"
        title="Open HR AI Copilot"
        id="ai-chatbot-float-btn"
      >
        {isOpen ? <X size={24} /> : <Bot size={24} className="group-hover:rotate-12 transition-transform" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-xxs text-white justify-center items-center font-bold">1</span>
          </span>
        )}
      </button>

      {/* CHAT WINDOW */}
      {isOpen && (
        <div 
          className="fixed bottom-36 right-6 z-40 w-96 max-w-[calc(100vw-2rem)] h-[500px] rounded-2xl glass-panel shadow-2xl overflow-hidden flex flex-col border border-slate-200/50 dark:border-slate-800/50 animate-slide-in-right"
          id="ai-chatbot-window"
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-700 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                  <Bot size={22} className="text-white" />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-brand-600 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-display font-bold text-sm">HR AI Copilot</span>
                  <span className="text-xxs px-1.5 py-0.5 rounded bg-white/20 text-white font-semibold font-mono tracking-wider">v1.2</span>
                </div>
                <p className="text-xxs text-indigo-100 flex items-center gap-1">
                  <Sparkles size={9} /> Intelligent Client-Side NLP
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-brand-600 text-white rounded-tr-none'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-100 dark:border-slate-800'
                  }`}
                >
                  {/* Markdown simulator (very basic list formats) */}
                  {msg.text.split('\n').map((line, lIdx) => {
                    if (line.startsWith('### ')) {
                      return <h4 key={lIdx} className="font-bold text-sm mb-1.5 text-brand-600 dark:text-brand-400">{line.replace('### ', '')}</h4>;
                    }
                    if (line.startsWith('- **')) {
                      const match = line.match(/- \*\*(.*?)\*\*:(.*)/);
                      if (match) {
                        return (
                          <div key={lIdx} className="ml-1 my-0.5 flex flex-wrap">
                            <span className="font-semibold text-slate-700 dark:text-slate-200">{match[1]}:</span>
                            <span className="ml-1 text-slate-600 dark:text-slate-300">{match[2]}</span>
                          </div>
                        );
                      }
                    }
                    if (line.startsWith('* ')) {
                      return <p key={lIdx} className="italic text-xxs text-slate-400 mt-1">{line.replace('* ', '')}</p>;
                    }
                    return <p key={lIdx} className="mb-1">{line}</p>;
                  })}

                  {/* Actions/Quick Reply Buttons */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-850 flex flex-col gap-1.5 w-full">
                      {msg.actions.map((act, actIdx) => (
                        <button
                          key={actIdx}
                          onClick={act.onClick}
                          className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 hover:bg-brand-50 dark:hover:bg-brand-950/20 text-xxs font-semibold text-brand-600 dark:text-brand-400 border border-slate-200/60 dark:border-slate-800 transition-colors text-left"
                        >
                          <span className="flex items-center gap-1.5">
                            {act.icon}
                            {act.label}
                          </span>
                          <ArrowRight size={10} className="opacity-60" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl rounded-tl-none px-4 py-3 w-20 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputValue);
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask: "what is my CL balance?"`}
              className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 border border-slate-200 dark:border-slate-700 transition-all font-sans"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className={`p-2 rounded-xl text-white shadow-md hover:scale-105 active:scale-95 transition-all ${
                inputValue.trim()
                  ? 'bg-gradient-to-tr from-brand-600 to-indigo-500'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 pointer-events-none'
              }`}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
