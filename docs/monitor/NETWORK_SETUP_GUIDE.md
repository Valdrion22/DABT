# Network Setup Guide for Local Supabase

Complete guide for exposing school-hosted Supabase to internet.

**Last Updated:** 2026-04-26

---

## Overview

```
Internet → Router → School Server → Docker (Supabase)
           ↓
        Port Forward
        Dynamic DNS
        SSL Cert
```

---

## Part 1: Dynamic DNS (Free Static Domain)

School IP changes? Dynamic DNS gives you permanent domain.

### Option A: DuckDNS (Recommended - Free)

**Setup:**

1. Visit https://www.duckdns.org
2. Sign in (Google/GitHub)
3. Create subdomain: `yourschool.duckdns.org`
4. Note your token

**Install updater on school server:**

```bash
# Linux
mkdir ~/duckdns
cd ~/duckdns
nano duck.sh
```

```bash
#!/bin/bash
echo url="https://www.duckdns.org/update?domains=yourschool&token=YOUR_TOKEN&ip=" | curl -k -o ~/duckdns/duck.log -K -
```

```bash
chmod +x duck.sh

# Test
./duck.sh
cat duck.log  # Should say "OK"

# Auto-update every 5 min
crontab -e
# Add:
*/5 * * * * ~/duckdns/duck.sh >/dev/null 2>&1
```

**Windows:**

```powershell
# Create C:\duckdns\update.ps1
$token = "YOUR_TOKEN"
$domain = "yourschool"
Invoke-WebRequest "https://www.duckdns.org/update?domains=$domain&token=$token&ip=" -OutFile C:\duckdns\log.txt

# Schedule task (run every 5 min)
# Task Scheduler → Create Basic Task → Trigger: Every 5 minutes → Action: Start Program
# Program: powershell.exe
# Arguments: -File C:\duckdns\update.ps1
```

### Option B: No-IP (Free + Paid)

1. Visit https://www.noip.com
2. Create account
3. Add hostname: `yourschool.ddns.net`
4. Download DUC (Dynamic Update Client)
5. Install + enter credentials
6. Runs in background, updates IP automatically

**Free tier:** 3 hostnames, confirm every 30 days
**Paid ($1.99/mo):** No confirmation needed

---

## Part 2: Port Forwarding

Open router ports so internet can reach school server.

### Find Router IP

```bash
# Linux/Mac
ip route | grep default
# or
netstat -rn | grep default

# Windows
ipconfig
# Look for "Default Gateway"
```

Usually: `192.168.1.1` or `192.168.0.1`

### Access Router Admin

1. Open browser: `http://192.168.1.1`
2. Login (check router label for default password)
3. Find "Port Forwarding" section
   - Might be under: Advanced → NAT → Port Forwarding
   - Or: Firewall → Port Forwarding

### Add Port Forward Rules

**Rule 1: HTTPS (Required)**
- External Port: `443`
- Internal Port: `443`
- Internal IP: `192.168.1.100` (school server IP)
- Protocol: `TCP`
- Name: `Supabase HTTPS`

**Rule 2: HTTP (Optional - for Let's Encrypt)**
- External Port: `80`
- Internal Port: `80`
- Internal IP: `192.168.1.100`
- Protocol: `TCP`
- Name: `Supabase HTTP`

**Rule 3: Supabase Studio (Optional - admin only)**
- External Port: `9999`
- Internal Port: `9999`
- Internal IP: `192.168.1.100`
- Protocol: `TCP`
- Name: `Supabase Studio`

### Find School Server IP

```bash
# Linux/Mac
ip addr show | grep inet

# Windows
ipconfig
# Look for "IPv4 Address"
```

**Make it static** (so port forward doesn't break):

**Linux:**
```bash
# Edit netplan (Ubuntu/Debian)
sudo nano /etc/netplan/01-netcfg.yaml
```

```yaml
network:
  version: 2
  ethernets:
    eth0:  # or your interface name
      dhcp4: no
      addresses:
        - 192.168.1.100/24
      gateway4: 192.168.1.1
      nameservers:
        addresses: [8.8.8.8, 8.8.4.4]
```

```bash
sudo netplan apply
```

**Windows:**
1. Control Panel → Network → Change Adapter Settings
2. Right-click adapter → Properties
3. IPv4 → Properties
4. Use the following IP:
   - IP: `192.168.1.100`
   - Subnet: `255.255.255.0`
   - Gateway: `192.168.1.1`
   - DNS: `8.8.8.8`, `8.8.4.4`

### Test Port Forward

```bash
# From OUTSIDE school network (use phone 4G)
curl http://YOUR_PUBLIC_IP:443
# Should connect (might show error, but connection works)

# Check public IP
curl ifconfig.me
```

---

## Part 3: SSL Certificate (HTTPS)

### Option A: Caddy (Easiest - Auto SSL)

**Install:**

```bash
# Ubuntu/Debian
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install caddy

# Windows
# Download from https://caddyserver.com/download
# Extract to C:\caddy\
```

**Configure:**

```bash
sudo nano /etc/caddy/Caddyfile
```

```
yourschool.duckdns.org {
    reverse_proxy localhost:8000
    
    # Optional: restrict to school IP range
    # @notschool {
    #     not remote_ip 192.168.1.0/24
    # }
    # respond @notschool 403
}

# Studio (admin only)
studio.yourschool.duckdns.org {
    reverse_proxy localhost:9999
    
    # Restrict to specific IPs
    @allowed {
        remote_ip 192.168.1.0/24 YOUR_HOME_IP
    }
    handle @allowed {
        reverse_proxy localhost:9999
    }
    respond 403
}
```

**Start:**

```bash
sudo systemctl enable caddy
sudo systemctl start caddy

# Check logs
sudo journalctl -u caddy -f
```

Caddy auto-gets Let's Encrypt cert. Done.

### Option B: Nginx + Certbot

**Install:**

```bash
sudo apt install nginx certbot python3-certbot-nginx
```

**Configure:**

```bash
sudo nano /etc/nginx/sites-available/supabase
```

```nginx
server {
    listen 80;
    server_name yourschool.duckdns.org;
    
    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/supabase /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**Get SSL:**

```bash
sudo certbot --nginx -d yourschool.duckdns.org

# Auto-renew (certbot adds cron job automatically)
# Test renewal:
sudo certbot renew --dry-run
```

---

## Part 4: Firewall Rules

**Linux (ufw):**

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp  # SSH (be careful!)
sudo ufw enable
sudo ufw status
```

**Windows Firewall:**

```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "Supabase HTTPS" -Direction Inbound -LocalPort 443 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "Supabase HTTP" -Direction Inbound -LocalPort 80 -Protocol TCP -Action Allow
```

---

## Part 5: Docker Supabase Setup

**Install Docker:**

```bash
# Linux
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
# Logout/login

# Windows
# Download Docker Desktop from docker.com
```

**Setup Supabase:**

```bash
# Clone
git clone --depth 1 https://github.com/supabase/supabase
cd supabase/docker

# Copy env
cp .env.example .env

# Generate secrets
openssl rand -base64 32  # JWT_SECRET
openssl rand -base64 32  # ANON_KEY
openssl rand -base64 32  # SERVICE_ROLE_KEY
openssl rand -base64 32  # POSTGRES_PASSWORD
```

**Edit `.env`:**

```bash
nano .env
```

```bash
# API
SITE_URL=https://yourschool.duckdns.org
API_EXTERNAL_URL=https://yourschool.duckdns.org

# Postgres
POSTGRES_PASSWORD=your-secure-password-here

# JWT
JWT_SECRET=your-jwt-secret-here
ANON_KEY=your-anon-key-here
SERVICE_ROLE_KEY=your-service-key-here

# Studio
STUDIO_PORT=9999
```

**Start:**

```bash
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Access Studio locally
# http://localhost:9999
```

---

## Part 6: Update Vercel

**Add env vars:**

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Add vars
vercel env add NEXT_PUBLIC_SUPABASE_URL
# Enter: https://yourschool.duckdns.org

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# Enter: (from .env file)

vercel env add SUPABASE_SERVICE_KEY
# Enter: (from .env file)

# Redeploy
vercel --prod
```

**Or via Vercel Dashboard:**

1. Go to project settings
2. Environment Variables
3. Add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://yourschool.duckdns.org`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (from .env)
   - `SUPABASE_SERVICE_KEY` = (from .env)
4. Redeploy

---

## Part 7: Test Connection

**From school network:**

```bash
curl https://yourschool.duckdns.org/rest/v1/
# Should return Supabase API response
```

**From outside (phone 4G):**

```bash
curl https://yourschool.duckdns.org/rest/v1/
# Should work same
```

**Test in app:**

1. Open Vercel site
2. Try login
3. Check browser console for errors
4. Should connect to school DB

---

## Troubleshooting

### Port forward not working

```bash
# Check if port open from outside
# Use: https://www.yougetsignal.com/tools/open-ports/
# Enter your public IP + port 443
# Should say "open"

# Check router logs
# Some routers block by default - enable "DMZ" for server IP (less secure but works)
```

### SSL cert fails

```bash
# Check DNS propagates
nslookup yourschool.duckdns.org
# Should return your public IP

# Check port 80 open (needed for Let's Encrypt)
curl http://yourschool.duckdns.org
# Should connect

# Caddy logs
sudo journalctl -u caddy -f
# Look for cert errors
```

### Can't connect from Vercel

```bash
# Check Supabase running
docker-compose ps
# All should be "Up"

# Check Supabase logs
docker-compose logs kong
# Look for connection errors

# Test API directly
curl https://yourschool.duckdns.org/rest/v1/ \
  -H "apikey: YOUR_ANON_KEY"
# Should return JSON
```

### Slow from outside school

- Normal (internet upload speed slower than download)
- Consider Supabase cloud if too slow
- Or use local monitor + cloud DB (hybrid approach)

---

## Security Checklist

- [ ] Change default router password
- [ ] Use strong Postgres password (20+ chars)
- [ ] Rotate JWT secrets regularly
- [ ] Enable firewall (only 80/443 open)
- [ ] Restrict Studio access (IP whitelist)
- [ ] Setup automatic backups
- [ ] Monitor access logs
- [ ] Keep Docker images updated
- [ ] Use VPN for admin access (optional)

---

## Backup Strategy

**Daily backups:**

```bash
# Create backup script
nano ~/backup-supabase.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/supabase"
mkdir -p $BACKUP_DIR

# Backup Postgres
docker exec supabase-db pg_dumpall -U postgres > $BACKUP_DIR/backup_$DATE.sql

# Keep last 7 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
chmod +x ~/backup-supabase.sh

# Schedule daily at 2 AM
crontab -e
# Add:
0 2 * * * ~/backup-supabase.sh
```

**Copy to external drive weekly:**

```bash
# Mount USB drive
sudo mount /dev/sdb1 /mnt/usb

# Copy backups
cp /backup/supabase/*.sql /mnt/usb/

# Unmount
sudo umount /mnt/usb
```

---

## Cost Summary

| Item | Cost |
|------|------|
| Dynamic DNS (DuckDNS) | Free |
| SSL Cert (Let's Encrypt) | Free |
| Old PC/server | $0 (reuse) |
| Electricity (24/7) | ~$5/month |
| Internet (existing) | $0 |
| **Total** | **$5/month** |

vs Supabase Cloud Pro: $25/month

**Savings:** $20/month = $240/year

---

## Maintenance

**Weekly:**
- Check server running
- Check disk space: `df -h`
- Check Docker: `docker-compose ps`

**Monthly:**
- Update system: `sudo apt update && sudo apt upgrade`
- Update Docker images: `docker-compose pull && docker-compose up -d`
- Test backups (restore to test DB)
- Review access logs

**Quarterly:**
- Rotate JWT secrets
- Review firewall rules
- Test disaster recovery
- Check SSL cert expiry (auto-renews but verify)

---

## When to Switch to Cloud

Consider Supabase cloud if:

- Internet unreliable at school
- No IT staff to maintain server
- Need 99.9% uptime SLA
- Multiple schools (easier to manage centrally)
- School network blocks incoming connections

Hybrid approach works too: Cloud DB + local monitor display.

---

**Questions?** Test each part before moving to next. Most issues = port forwarding or DNS.
