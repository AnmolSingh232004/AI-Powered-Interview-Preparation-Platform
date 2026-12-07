# Deploying to AWS EC2 Free Plan ($100 credit) — HTTP only

This guide deploys the app to a single Ubuntu EC2 instance using Docker Compose. Only two ports are open to the internet:

- `22/tcp` — SSH
- `80/tcp` — Nginx (React build + `/api` reverse proxy)

PostgreSQL and Spring Boot stay on the internal Docker network and are never published on the host. There is no HTTPS/TLS in this setup; use it for demos and learning, and avoid sending sensitive data.

The instructions assume the AWS Free Plan with $100 in credits. Stop the instance when you are not demoing to make the credit last as long as possible.

## 1. Launch an EC2 instance

In the AWS Console, go to **EC2 → Instances → Launch an instance**.

1. **Name and tags**: give it a recognizable name, e.g. `interviewai`.
2. **Application and OS Image (AMI)**: **Ubuntu Server 24.04 LTS (64-bit x86)**.
3. **Instance type**: `t3.small` (2 vCPU, 2 GB RAM) — Free-Tier eligible on the $100 credit Free Plan. If `t3.small` is unavailable in your region, fall back to `t3.micro`.
4. **Key pair**: choose **Create new key pair**.
   - Name: `interview-key`
   - Key pair type: **RSA**
   - Private key file format: **`.pem`**
   - Download `interview-key.pem` and keep it safe. You cannot download it again.
5. **Network settings** (Security Group):
   - Keep **Auto-assign public IPv4** enabled.
   - **Do not** allocate an Elastic IP. Elastic IPs burn credit while the instance is stopped; the automatically assigned public IPv4 is enough for this deployment.
   - Create a security group with these inbound rules:
     - `SSH` — port `22` — source `0.0.0.0/0`
     - `HTTP` — port `80` — source `0.0.0.0/0`
   - Keep `5432` (PostgreSQL) and `8080` (Spring Boot) closed. They stay inside Docker.
   - For better security, restrict SSH to **My IP** if you do not need to connect from different networks.
6. **Storage**: **16 GB gp3**. The default 8 GB can fill up during the Maven and Vite Docker builds and cause disk-full errors.
7. Launch the instance and wait until it is **Running**. Copy its **Public IPv4 address** from the instance details.

## 2. SSH into the instance

On Linux or macOS:

```bash
chmod 400 ~/Downloads/interview-key.pem
ssh -i ~/Downloads/interview-key.pem ubuntu@<EC2_PUBLIC_IP>
```

On Windows PowerShell, restrict the key file permissions first:

```powershell
icacls "C:\Users\<YOU>\Downloads\interview-key.pem" /inheritance:r /grant:r "$($env:USERNAME):(R)"
ssh -i "C:\Users\<YOU>\Downloads\interview-key.pem" ubuntu@<EC2_PUBLIC_IP>
```

Replace `<EC2_PUBLIC_IP>` with the address from the EC2 console.

## 3. Add 2 GB of swap (prevents OOM builds)

The Maven and Vite builds inside Docker can exhaust the memory on a small instance. Add a 2 GB swap file:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Verify:

```bash
free -h
swapon --show
```

## 4. Install Docker and Git

```bash
sudo apt update && sudo apt install -y git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
```

Log out and reconnect so the Docker group membership applies:

```bash
exit
```

```bash
ssh -i ~/Downloads/interview-key.pem ubuntu@<EC2_PUBLIC_IP>
docker compose version
git --version
```

## 5. Clone the repo, configure `.env`, and start the stack

```bash
git clone https://github.com/AnmolSingh232004/AI-Powered-Interview-Preparation-Platform.git
cd AI-Powered-Interview-Preparation-Platform
cp .env.example .env
```

Generate a strong JWT secret:

```bash
openssl rand -base64 48
```

Open `.env` and fill in the values:

```bash
nano .env
```

```dotenv
POSTGRES_PASSWORD=<strong-db-password>
JWT_SECRET=<paste-the-openssl-output-here>
AI_API_URL=https://your-ai-provider/v1/chat/completions
AI_API_KEY=<your-ai-api-key>
AI_MODEL=openai/gpt-oss-120b
VITE_API_URL=
```

Notes:

- `POSTGRES_PASSWORD` is used by both PostgreSQL and the backend.
- `JWT_SECRET` must be at least 32 characters.
- Keep `VITE_API_URL` empty: Nginx serves the React build and proxies same-origin `/api` requests to Spring Boot.
- Never commit `.env`; it is already git-ignored.

Start the production stack:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

The first build can take several minutes. Check that the containers are running:

```bash
docker compose -f docker-compose.prod.yml ps
```

Verify the backend through Nginx:

```bash
curl http://localhost/api/health
# {"status":"Backend is running"}
```

Open the app on desktop and mobile:

```text
http://<EC2_PUBLIC_IP>
```

If the page does not load:

- Confirm the security group allows inbound TCP `80`.
- Check `docker compose -f docker-compose.prod.yml logs -f backend` and `... logs -f frontend`.
- A `502` from Nginx usually means the backend is still starting or crashed.

## 6. Credit-saving and maintenance commands

View logs:

```bash
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml logs -f frontend
docker compose -f docker-compose.prod.yml logs --tail=100 postgres
```

Pull updates and rebuild:

```bash
git pull && docker compose -f docker-compose.prod.yml up -d --build
```

The PostgreSQL data stays in the `postgres_data` Docker volume across rebuilds. Do not run `down -v` unless you want to delete the database.

Stop the instance when you are not demoing:

1. AWS Console → **EC2 → Instances**.
2. Select the instance → **Instance state → Stop instance**.

Stopping releases the auto-assigned public IPv4 address, so the instance gets a **new public IP** the next time you start it. Update your browser URL and SSH command after each restart.

If you need the same IP during placement/demo week, keep the instance running for that period instead of stopping it. Everything else (containers, database volume, images) is preserved while the instance is stopped.

The $100 credit is designed to last up to 6 months with light usage; check **Billing → Cost Explorer** regularly and stop the instance whenever it is idle to avoid burning compute credit. Terminate the instance and delete unused resources when you are completely done.
