from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .services import IntentGatekeeperService

class AnalyzePromptView(APIView):
    def post(self, request):
        user_prompt = request.data.get('prompt', '')
        
        if not user_prompt:
            return Response(
                {"error": "Prompt field is required."}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        detected_intent = IntentGatekeeperService.classify_intent(user_prompt)
        
        return Response({
            "prompt": user_prompt,
            "intent": detected_intent
        }, status=status.HTTP_200_OK)