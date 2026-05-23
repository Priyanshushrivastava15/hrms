/**
 * Helper utility to dynamically resolve microservice endpoint base URLs.
 * If the frontend app is accessed via an IP (e.g. 192.168.x.x) or domain other than localhost/127.0.0.1,
 * it replaces 'localhost' and '127.0.0.1' with the active hostname/IP of the host device running the servers.
 */
export const getServiceUrl = (envUrl: string, defaultPortUrl: string): string => {
  const url = envUrl || defaultPortUrl;
  const hostname = window.location.hostname;
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return url.replace(/localhost|127\.0\.0\.1/g, hostname);
  }
  return url;
};
