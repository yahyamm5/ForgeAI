from apps.gatekeeper.services import IntentGatekeeperService
from apps.generator.services import AppGeneratorService
from apps.dockerizer.services import DockerizerService

class OrchestratorService:
    @staticmethod
    def execute_pipeline(prompt: str, app_name: str, language_stack: str, db_type: str = "sqlite") -> dict:
        """
        Runs the entire end-to-end automation pipeline sequentially, safely passing
        database configuration context down through generation and active deployment stages.
        """
        # 1. Phase One: Intent evaluation check via Gatekeeper
        intent = IntentGatekeeperService.classify_intent(prompt)

        if intent != 'APPLICATION':
            return {
                "pipeline_status": "SKIPPED",
                "reason": "Prompt was classified as standard CONVERSATION. No code generated."
            }
        
        # 2. Phase Two: Scaffold source files while injecting specific database driver rules
        gen_result = AppGeneratorService.generate_app_files(
            app_name=app_name,
            language_stack=language_stack,
            description=prompt,
            db_type=db_type
        )

        if gen_result.get("status") != "SUCCESS":
            return {
                "pipeline_status": "FAILED",
                "stage": "GENERATOR",
                "error": gen_result.get("error")
            }
        
        # 3. Phase Three: Deploy application services via Docker Compose with dynamic database linking
        docker_result = DockerizerService.containerize_app(
            app_name=app_name, 
            db_type=db_type
        )
        
        if docker_result.get("status") != "SUCCESS":
            return {
                "pipeline_status": "PARTIAL_SUCCESS",
                "stage": "DOCKERIZER",
                "message": "Source code generated successfully, but infrastructure deployment layer failed.",
                "error": docker_result.get("error"),
                "workspace_directory": gen_result.get("directory"),
                "generated_files": gen_result.get("files")
            }
        
        # Phase Four: Entire pipeline completed successfully!
        return {
            "pipeline_status": "COMPLETED",
            "app_name": app_name,
            "target_stack": language_stack,
            "database_type": db_type,
            "workspace_directory": gen_result.get("directory"),
            "generated_files": gen_result.get("files"),
            "docker_artifacts": docker_result.get("artifacts"),
            "runtime_metadata": docker_result.get("runtime_context")  # Contains live container IDs and port allocations for React
        }