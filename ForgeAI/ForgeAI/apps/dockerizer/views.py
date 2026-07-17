from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .services import DockerizerService

class ContainerizeAppView(APIView):
    def post(self, request):
        app_name = request.data.get('app_name')
        db_type = request.data.get('db_type', 'sqlite') # Fallback to sqlite if unstated

        if not app_name:
            return Response({"error": "app_name is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Call the updated execution engine
        result = DockerizerService.containerize_app(app_name=app_name, db_type=db_type)

        if result["status"] == "SUCCESS":
            return Response(result, status=status.HTTP_201_CREATED)
        return Response(result, status=status.HTTP_500_INTERNAL_SERVER_ERROR)