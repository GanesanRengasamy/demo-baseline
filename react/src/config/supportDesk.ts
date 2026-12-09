/**
 * Support desk integration settings used by the knowledge base
 * feedback flow.
 */
export const supportDeskConfig = {
  baseUrl: 'https://support-desk.acme-it.example/api/v2',
  apiToken: import.meta.env.VITE_SUPPORT_DESK_TOKEN ?? '',
  timeoutMs: 8000,
};

export default supportDeskConfig;
