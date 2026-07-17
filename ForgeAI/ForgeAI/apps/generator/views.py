from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .services import AppGeneratorService

class GenerateAppView(APIView):
    def post(self, request):
        """
        API Endpoint to trigger standalone scaffolding of source files.
        Captures requirements, structural languages, and target database choices.
        """
        app_name = request.data.get('app_name', 'my_generated_app')
        language_stack = request.data.get('language_stack', 'Python/Flask')
        db_type = request.data.get('db_type', 'sqlite')  # Captures the database context choice
        description = request.data.get('description', '')

        # Fail-fast constraint validation
        if not description:
            return Response(
                {"error": "Description field is required to guide the generation engine."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Trigger context-aware file generation logic
        result = AppGeneratorService.generate_app_files(
            app_name=app_name,
            language_stack=language_stack,
            db_type=db_type,
            description=description
        )

        # Return correct status response patterns based on service outcome
        if result["status"] == "SUCCESS":
            return Response(result, status=status.HTTP_201_CREATED)
            
        return Response(result, status=status.HTTP_500_INTERNAL_SERVER_ERROR)