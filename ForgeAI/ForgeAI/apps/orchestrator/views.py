from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .services import OrchestratorService

class RunPipelineView(APIView):
    def post(self, request):
        prompt = request.data.get('prompt')
        app_name = request.data.get('app_name')
        language_stack = request.data.get('language_stack', 'Python')
        db_type = request.data.get('db_type', 'sqlite')

        if not prompt or not app_name:
            return Response(
                {"error": "Both 'prompt' and 'app_name' fields are required."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Trigger the synchronized orchestration pipeline engine
        result = OrchestratorService.execute_pipeline(
            prompt=prompt, 
            app_name=app_name, 
            language_stack=language_stack,
            db_type=db_type
        )

        # 1. Pipeline completed perfectly
        if result["pipeline_status"] == "COMPLETED":
            return Response(result, status=status.HTTP_201_CREATED)
            
        # 2. Gatekeeper skipped standard chat conversations
        elif result["pipeline_status"] == "SKIPPED":
            return Response(result, status=status.HTTP_200_OK)
            
        # 3. Safe Fallback: Return the error details with HTTP 400 so the frontend can display them
        return Response(result, status=status.HTTP_400_BAD_REQUEST)