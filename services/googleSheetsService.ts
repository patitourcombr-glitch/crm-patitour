
const API_URL = 'https://script.google.com/macros/s/AKfycbxdpeBptcwvbkgZHfwM3VvBQKoUZwg9h0FxXuYMNpwxCJeQ4dHxCBIO-vyqjxk2bfhX7Q/exec';

export const googleSheetsService = {
  fetchData: async (action: string) => {
    try {
      const timestamp = new Date().getTime();
      const response = await fetch(`${API_URL}?action=${action}&t=${timestamp}`, {
        method: 'GET',
        redirect: 'follow'
      });
      
      if (!response.ok) throw new Error('Erro na rede');
      const json = await response.json();
      return json;
    } catch (error) {
      console.error(`Erro ao buscar ${action}:`, error);
      return [];
    }
  },

  sendData: async (action: string, data: any) => {
    try {
      await fetch(API_URL, {
        method: 'POST',
        mode: 'no-cors', 
        cache: 'no-store',
        credentials: 'omit',
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({ action, data }),
      });
      return true;
    } catch (error) {
      console.error(`Erro ao enviar ${action}:`, error);
      return false;
    }
  }
};
