import os
import subprocess
import json

class DockerizerService:
    @staticmethod
    def containerize_app(app_name: str, db_type: str = "sqlite", output_root: str = "generated_apps") -> dict:
        """
        Inspects the generated application folder, builds a dynamic multi-container 
        Docker Compose configuration based on the requested stack and database, 
        programmatically deploys it via the Docker Engine, and extracts runtime metadata.
        """
        app_dir = os.path.join(output_root, app_name)
        
        # Verify the target app actually exists first
        if not os.path.exists(app_dir):
            return {"status": "FAILED", "error": f"Application folder '{app_name}' not found."}

        # 1. Detect the environment stack by scanning existing files
        existing_files = os.listdir(app_dir)
        
        # Determine internal container port based on language stack detection
        if "requirements.txt" in existing_files or any(f.endswith('.py') for f in existing_files):
            dockerfile_content = (
                "FROM python:3.10-slim\n\n"
                "WORKDIR /app\n\n"
                "COPY requirements.txt .\n"
                "RUN pip install --no-cache-dir -r requirements.txt\n\n"
                "COPY . .\n\n"
                "EXPOSE 5000\n\n"
                'CMD ["python", "app.py"]\n'
            )
            app_port = 5000
        else:
            # Generic fallback configuration
            dockerfile_content = (
                "FROM alpine:latest\n"
                "WORKDIR /app\n"
                "COPY . .\n"
                'CMD ["echo", "App container successfully deployed!"]\n'
            )
            app_port = 80

        # 2. Programmatically engineer the multi-container docker-compose schema
        # Base web container configuration
        compose_services = {
            "web": {
                "build": ".",
                "container_name": f"{app_name.lower()}_web_container",
                "ports": [f"{app_port}:{app_port}"],
                "restart": "always",
                "environment": [],
                "depends_on": []
            }
        }

        # Dynamically inject specified Database containers and network configs
        db_choice = db_type.lower()
        if db_choice == "postgres":
            compose_services["db"] = {
                "image": "postgres:15-alpine",
                "container_name": f"{app_name.lower()}_db_container",
                "environment": [
                    "POSTGRES_DB=forge_db",
                    "POSTGRES_USER=forge_user",
                    "POSTGRES_PASSWORD=forge_password"
                ],
                "ports": ["5432:5432"]
            }
            compose_services["web"]["environment"].extend([
                "DB_HOST=db",
                "DB_NAME=forge_db",
                "DB_USER=forge_user",
                "DB_PASSWORD=forge_password"
            ])
            compose_services["web"]["depends_on"].append("db")

        elif db_choice == "mysql":
            compose_services["db"] = {
                "image": "mysql:8.0",
                "container_name": f"{app_name.lower()}_db_container",
                "environment": [
                    "MYSQL_DATABASE=forge_db",
                    "MYSQL_USER=forge_user",
                    "MYSQL_PASSWORD=forge_password",
                    "MYSQL_ROOT_PASSWORD=root_password"
                ],
                "ports": ["3306:3306"]
            }
            compose_services["web"]["environment"].extend([
                "DB_HOST=db",
                "DB_NAME=forge_db",
                "DB_USER=forge_user",
                "DB_PASSWORD=forge_password"
            ])
            compose_services["web"]["depends_on"].append("db")

        # Manually assemble valid YAML structure to avoid strict third-party text layout formatting blocks
        compose_content = "version: '3.8'\n\nservices:\n"
        for s_name, s_config in compose_services.items():
            compose_content += f"  {s_name}:\n"
            if "image" in s_config:
                compose_content += f"    image: {s_config['image']}\n"
            if "build" in s_config:
                compose_content += f"    build: {s_config['build']}\n"
            compose_content += f"    container_name: {s_config['container_name']}\n"
            if s_config["ports"]:
                compose_content += f"    ports:\n      - \"{s_config['ports'][0]}\"\n"
            if "restart" in s_config:
                compose_content += f"    restart: {s_config['restart']}\n"
            if s_config["environment"]:
                compose_content += "    environment:\n"
                for env in s_config["environment"]:
                    compose_content += f"      - {env}\n"
            if s_config["depends_on"]:
                compose_content += "    depends_on:\n"
                for dep in s_config["depends_on"]:
                    compose_content += f"      - {dep}\n"
            compose_content += "\n"

        try:
            # 3. Physically write configurations to the generated workspace disk space
            dockerfile_path = os.path.join(app_dir, "Dockerfile")
            with open(dockerfile_path, "w", encoding="utf-8") as f:
                f.write(dockerfile_content)

            compose_path = os.path.join(app_dir, "docker-compose.yml")
            with open(compose_path, "w", encoding="utf-8") as f:
                f.write(compose_content)

            # 4. Interface directly with the host's Docker Daemon to spin up infrastructure
            # Runs 'docker compose up -d' asynchronously relative to python, inside the target workspace directory
            deploy_process = subprocess.run(
                ["docker", "compose", "up", "-d"],
                cwd=app_dir,
                capture_output=True,
                text=True
            )

            if deploy_process.returncode != 0:
                return {
                    "status": "FAILED", 
                    "error": f"Docker Engine setup failed: {deploy_process.stderr}"
                }

            # 5. Interrogate the Docker daemon to fetch runtime Container IDs and status
            inspect_process = subprocess.run(
                ["docker", "compose", "ps", "--format", "json"],
                cwd=app_dir,
                capture_output=True,
                text=True
            )
            
            # Map running container structural info back to array structures
            live_containers = []
            if inspect_process.stdout:
                try:
                    for line in inspect_process.stdout.strip().split("\n"):
                        if line:
                            live_containers.append(json.loads(line))
                except Exception:
                    # Fallback structural metadata if parser gets caught by variations in host engine JSON string format output
                    live_containers = [{"Service": k, "Name": v["container_name"]} for k, v in compose_services.items()]

            return {
                "status": "SUCCESS",
                "message": f"Successfully containerized and active-deployed {app_name} to local Docker environment.",
                "artifacts": ["Dockerfile", "docker-compose.yml"],
                "runtime_context": {
                    "app_port": app_port,
                    "database_tier": db_type,
                    "containers": live_containers
                }
            }

        except Exception as e:
            return {"status": "FAILED", "error": str(e)}