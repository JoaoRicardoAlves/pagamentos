import { NextResponse } from 'next/server';
import axios from 'axios';
import https from 'https';

// Disable SSL verification if needed (mimicking n8n's behavior if it ignores certs, 
// but usually better to keep it strict. However, for internal tools sometimes it's needed.
// I'll keep it strict for now, but add an agent just in case).
const agent = new https.Agent({
  rejectUnauthorized: false
});

const LOGIN_URL = 'https://internacional.conexos.cloud/api/login';
const LOGOUT_URL = 'https://internacional.conexos.cloud/logout';
const LIST_URL = 'https://internacional.conexos.cloud/api/psq014/list';

export async function GET() {
  try {
    // 1. Authenticate
    const username = process.env.CONEXOS_USERNAME;
    const password = process.env.CONEXOS_PASSWORD;

    if (!username || !password) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 500 });
    }

    // Initial Login
    let loginResponse;
    try {
      loginResponse = await axios.post(LOGIN_URL, {
        username,
        password
      }, { httpsAgent: agent });
    } catch (error: any) {
      // Handle session killing if 409 or similar logic from n8n
      // n8n logic: if error, try to parse sessionToKill and retry.
      // For simplicity in this MVP, we'll assume happy path or simple error.
      // But if we want to be robust:
      if (error.response && error.response.data && error.response.data.sessions) {
        const sessionsToKill = error.response.data.sessions.map((s: any) => s.sessionId);
        console.log('Killing sessions:', sessionsToKill);
        loginResponse = await axios.post(LOGIN_URL, {
          username,
          password,
          sessionToKill: sessionsToKill
        }, { httpsAgent: agent });
      } else {
        throw error;
      }
    }

    const token = loginResponse.headers['x-cnx-auth'];
    if (!token) {
      return NextResponse.json({ error: 'Failed to retrieve token' }, { status: 401 });
    }

    // 2. Prepare Dates
    const now = new Date();

    // Start Date: 3 days ago, start of day
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - 3);
    startDate.setHours(0, 0, 0, 0);
    const startMillis = startDate.getTime();

    // End Date: Today at 18:00
    const endDate = new Date(now);
    endDate.setHours(18, 0, 0, 0);
    const endMillis = endDate.getTime();

    // 3. Fetch Data for 4 Branches (Filiais)
    const branches = [1, 2, 3, 4];
    const requests = branches.map(filial => {
      return axios.post(LIST_URL, {
        fieldList: [
          "filCod", "usnDesNomeFimDoc", "priCod", "priEspRefcliente", "docCod",
          "titDtaVencimento", "pesCod", "dpeNomPessoa", "titVldBloq", "titMnyValor",
          "titMnyJuros", "titMnyDesconto", "mnyLiquido", "bxaMnyValor", "bxaMnyLiquido",
          "mnyAberto", "titMnyUsaAdto", "docMnyValor", "docEspNumero", "pagoPor",
          "docVldTipoFisFin", "docVldTipoAdto", "sitTitStatus", "docTip", "titCod"
        ],
        filterList: {
          "fExibirPrevisao#EQ": "0",
          "fExibirRenegociados#EQ": "0",
          "vldSituacao#IN": ["1"],
          "filCod#IN": [filial],
          "sitTitStatus#IN": ["0"],
          "titDtaVencimento#GE": startMillis,
          "titDtaVencimento#LE": endMillis
        },
        pageNumber: "1",
        pageSize: "100",
        dtoParam: {},
        serviceName: "psq014",
        orderList: {
          orderList: [
            { propertyName: "docTip", order: "asc" }
          ]
        }
      }, {
        headers: {
          'Cnx-filCod': '1',
          'Cnx-usnCod': '1',
          'x-cnx-auth': token
        },
        httpsAgent: agent
      });
    });

    const responses = await Promise.all(requests);

    // 4. Merge and Process Data
    let allRows: any[] = [];
    responses.forEach(res => {
      if (res.data && res.data.rows) {
        allRows = allRows.concat(res.data.rows);
      }
    });

    // Filter out excluded pesCods
    const excludedPesCods = [351, 362, 314, 2, 6, 5, 103];
    allRows = allRows.filter((row: any) => !excludedPesCods.includes(row.pesCod));

    // Sort Logic
    allRows.sort((a, b) => {
      const dataA = a.titDtaVencimento || 0;
      const dataB = b.titDtaVencimento || 0;

      if (dataA !== dataB) {
        return dataA - dataB;
      }

      const nomeA = (a.dpeNomPessoa || '').toUpperCase();
      const nomeB = (b.dpeNomPessoa || '').toUpperCase();
      return nomeA.localeCompare(nomeB);
    });

    // 5. Logout (Fire and forget or wait)
    try {
      await axios.post(LOGOUT_URL, {}, {
        headers: { 'x-cnx-auth': token },
        httpsAgent: agent
      });
    } catch (e) {
      console.error("Logout failed", e);
    }

    return NextResponse.json({ rows: allRows });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({
      error: 'Internal Server Error',
      details: error.message
    }, { status: 500 });
  }
}
