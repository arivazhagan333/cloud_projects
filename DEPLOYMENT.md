# AWS Deployment Guide

This document describes how to deploy the **Online Food Ordering System** (Express.js backend + MySQL + Static HTML frontend) to AWS. We will use a standard, cost-effective production architecture:
- **AWS RDS (Relational Database Service)**: Manages the MySQL database server.
- **AWS EC2 (Elastic Compute Cloud)**: Hosts the Node.js/Express application and serves static frontend files.
- **Nginx**: Operates as a reverse proxy, SSL termination point, and static asset server.
- **PM2**: Node.js process manager to keep the backend server running permanently in the background.

---

## Architecture Overview

```mermaid
graph TD
    Client[Web Browser Client] -->|HTTPS 443| Nginx[Nginx Reverse Proxy]
    Nginx -->|Proxy Pass Port 5000| Express[Express Node.js Server]
    Express -->|Port 3306| RDS[AWS RDS MySQL Database]
```

---

## Step 1: Set Up AWS RDS (MySQL Database)

1. **Log in** to your AWS Management Console and search for **RDS**.
2. Click **Create database**:
   - **Database creation method**: Easy Create (or Standard Create for full control).
   - **Engine options**: MySQL.
   - **Templates**: Free Tier (to avoid charges during testing).
   - **DB instance identifier**: `food-ordering-db`.
   - **Master username**: Choose a username (e.g., `admin`).
   - **Master password**: Choose a strong password and write it down.
3. Scroll down and click **Create database**.
4. **Database Security Group Configuration**:
   - Under the database details, find the **Connectivity & security** tab.
   - Click on the security group linked under **VPC security groups**.
   - Select the security group, go to **Inbound rules**, and click **Edit inbound rules**.
   - Add a rule:
     - **Type**: MYSQL/Aurora (Port 3306).
     - **Source**: `0.0.0.0/0` (For testing) or ideally set it to the Private IP range of your EC2 instance or security group for secure internal connection.
     - Save rules.
5. Copy the database **Endpoint** once the RDS status transitions to `Available`.

---

## Step 2: Set Up AWS EC2 (Application Server)

1. Navigate to the **EC2 Console** and click **Launch instance**:
   - **Name**: `food-ordering-server`.
   - **OS Image**: Ubuntu Server (latest LTS release, e.g., Ubuntu 24.04 LTS).
   - **Instance type**: `t2.micro` (Free Tier eligible).
   - **Key pair**: Create a new key pair (`.pem` format), download it, and keep it safe.
2. **Network Settings**:
   - Ensure the boxes for **Allow SSH traffic from**, **Allow HTTPS traffic from the internet**, and **Allow HTTP traffic from the internet** are all checked.
3. Click **Launch instance**.
4. Once running, note down the EC2 **Public IPv4 Address**.

---

## Step 3: Install Node.js, PM2, and Nginx on EC2

Connect to your EC2 instance via SSH:
```bash
# Set permissions on your downloaded key pair file
chmod 400 your-key.pem

# SSH into the EC2 instance
ssh -i "your-key.pem" ubuntu@<your-ec2-public-ip>
```

Once logged inside the EC2 terminal, run updates and install dependencies:
```bash
# Update local packages
sudo apt update && sudo apt upgrade -y

# Install Node.js (NodeSource repository method for modern LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installations
node -v
npm -v

# Install PM2 (Process Manager) globally
sudo npm install pm2 -g

# Install Nginx (Web Server / Reverse Proxy)
sudo apt install nginx -y
```

---

## Step 4: Transfer Project Files and Install Backend

1. **Option A (Git)**: Push your folder code to GitHub, then clone it onto your EC2 server:
   ```bash
   git clone <your-repository-url> food-ordering-system
   cd food-ordering-system/backend
   ```
2. **Option B (SCP/SFTP)**: Upload files directly using terminal tools:
   ```bash
   scp -i your-key.pem -r ./food-ordering-system ubuntu@<your-ec2-public-ip>:~/
   ```

Inside the `backend/` directory, install packages:
```bash
cd ~/food-ordering-system/backend
npm install --production
```

---

## Step 5: Configure Environment Variables

Create the database configuration file `.env` inside the `backend/` folder:
```bash
nano .env
```
Copy and populate this template with your AWS credentials:
```ini
PORT=5000
DB_HOST=<your-rds-database-endpoint>
DB_PORT=3306
DB_NAME=food_ordering
DB_USER=<your-rds-username>
DB_PASSWORD=<your-rds-password>
JWT_SECRET=<generate-a-strong-random-key>
```
*Press `Ctrl+O` then `Enter` to write files, and `Ctrl+X` to exit nano.*

### Seed & Launch backend in PM2:
Run your application using PM2 so it operates permanently:
```bash
# Start server with PM2
pm2 start server.js --name "food-app"

# Ensure PM2 restarts automatically on EC2 reboot
pm2 startup
# (Copy and run the exact command outputted by the screen in the console)
pm2 save
```

---

## Step 6: Configure Nginx Reverse Proxy

We will configure Nginx to route all public traffic (port 80/443) directly into the local Node backend application running on port 5000.

1. Open default site configuration:
   ```bash
   sudo nano /etc/nginx/sites-available/default
   ```
2. Replace all the contents with:
   ```nginx
   server {
       listen 80 default_server;
       listen [::]:80 default_server;

       server_name _; # Or replace with your domain name (e.g. food.example.com)

       # Forward API requests to the Node.js Express server
       location /api/ {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }

       # Forward Uploaded Images requests to node backend uploads folder
       location /uploads/ {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
       }

       # Serve static frontend files
       location / {
           root /home/ubuntu/food-ordering-system/frontend;
           index index.html;
           try_files $uri $uri/ /index.html;
       }
   }
   ```
3. Test Nginx syntax and restart:
   ```bash
   sudo nginx -t
   sudo systemctl restart nginx
   ```

---

## Step 7: Secure the Site with SSL (Let's Encrypt)

If you have a domain pointed to your EC2 Elastic IP, you can secure it with SSL:
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain and configure SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
Certbot will ask you questions to automatically set up the SSL redirect from `HTTP` to `HTTPS`. 

Once completed, navigate to `https://yourdomain.com` in your browser!
