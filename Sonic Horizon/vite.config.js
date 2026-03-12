import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import https from 'https'

const agent = new https.Agent({
  rejectUnauthorized: false
});

let activeRequests = 0;
const requestQueue = [];

function processQueue() {
  if (activeRequests < 2 && requestQueue.length > 0) {
    const nextReq = requestQueue.shift();
    activeRequests++;
    nextReq(() => {
      activeRequests--;
      setTimeout(processQueue, 1500); // Wait 1.5 seconds between AI generations
    });
  }
}

function pollinationsProxy() {
  return {
    name: 'pollinations-proxy',
    configureServer(server) {
      server.middlewares.use('/api/generate-poster', (req, res) => {
        const queryIdx = req.url.indexOf('?');
        let prompt = 'concert';
        if (queryIdx !== -1) {
           const query = new URLSearchParams(req.url.slice(queryIdx));
           prompt = query.get('prompt') || prompt;
        }
        
        const targetUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=1000&nologo=true`;
        
        requestQueue.push((done) => {
          https.get(targetUrl, { agent }, (backendRes) => {
            backendRes.headers['access-control-allow-origin'] = '*';
            res.writeHead(backendRes.statusCode, backendRes.headers);
            backendRes.pipe(res);
            backendRes.on('end', done);
          }).on('error', (e) => {
            res.statusCode = 500;
            res.end(e.message);
            done();
          });
        });
        
        processQueue();
      });
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pollinationsProxy()],
})
