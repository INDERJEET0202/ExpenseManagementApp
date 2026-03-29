const SF_LOGIN_URL = process.env.EXPO_PUBLIC_SF_LOGIN_URL || 'https://login.salesforce.com';
const SF_CLIENT_ID = process.env.EXPO_PUBLIC_SF_CLIENT_ID || '';
const SF_CLIENT_SECRET = process.env.EXPO_PUBLIC_SF_CLIENT_SECRET || '';
const SF_USERNAME = process.env.EXPO_PUBLIC_SF_USERNAME || '';
const SF_PASSWORD = process.env.EXPO_PUBLIC_SF_PASSWORD || '';

let accessToken: string | null = null;
let instanceUrl: string | null = null;

export const salesforce = {
  async authenticate() {
    if (accessToken && instanceUrl) return { accessToken, instanceUrl };
    
    if (!SF_CLIENT_ID || !SF_USERNAME) {
      console.warn('Salesforce Credentials missing from .env');
      return { accessToken: null, instanceUrl: null };
    }

    try {
      const body = `grant_type=password&client_id=${encodeURIComponent(SF_CLIENT_ID)}&client_secret=${encodeURIComponent(SF_CLIENT_SECRET)}&username=${encodeURIComponent(SF_USERNAME)}&password=${encodeURIComponent(SF_PASSWORD)}`;

      const response = await fetch(`${SF_LOGIN_URL}/services/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error_description || 'Failed to authenticate with Salesforce');
      }

      accessToken = data.access_token;
      instanceUrl = data.instance_url;
      return { accessToken, instanceUrl };
    } catch (error) {
      console.error('Salesforce Auth Error:', error);
      throw error;
    }
  },

  async upsertCategory(category: any) {
    const { accessToken, instanceUrl } = await this.authenticate();
    if (!accessToken) return;

    const response = await fetch(`${instanceUrl}/services/data/v60.0/sobjects/Category__c/App_ID__c/${category.id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Name: category.name,
        Type__c: category.type,
        Icon_Name__c: category.icon_name,
        Hex_Color__c: category.hex_color
      })
    });
    
    if (!response.ok && response.status !== 204 && response.status !== 201) {
       const err = await response.text();
       console.error('Salesforce Category Upsert Error:', err);
    }
  },

  async upsertTransaction(transaction: any) {
    const { accessToken, instanceUrl } = await this.authenticate();
    if (!accessToken) return;

    // Convert ISO date to YYYY-MM-DD for Salesforce Date__c field
    const dateOnly = transaction.date.split('T')[0];

    const response = await fetch(`${instanceUrl}/services/data/v60.0/sobjects/Transaction__c/App_ID__c/${transaction.id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Amount__c: transaction.amount,
        Date__c: dateOnly,
        Type__c: transaction.type,
        Note__c: transaction.note || '',
        Category_ID__c: transaction.category_id
      })
    });

    if (!response.ok && response.status !== 204 && response.status !== 201) {
       const err = await response.text();
       console.error('Salesforce Transaction Upsert Error:', err);
    }
  },
  
  async deleteTransaction(id: string) {
    const { accessToken, instanceUrl } = await this.authenticate();
    if (!accessToken) return;

    const response = await fetch(`${instanceUrl}/services/data/v60.0/sobjects/Transaction__c/App_ID__c/${id}`, {
       method: 'DELETE',
       headers: {
         'Authorization': `Bearer ${accessToken}`,
       }
    });

    if (!response.ok && response.status !== 204 && response.status !== 404) {
       console.error('Salesforce Transaction Delete Error:', await response.text());
    }
  }
};
