"""AI advisor API views."""

from django.utils.decorators import method_decorator
from django_ratelimit.decorators import ratelimit
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AIChat
from .serializers import AIChatCreateSerializer, AIChatDetailSerializer, AIChatSerializer
from .services.advisor import (
    AdvisorConfigurationError,
    AdvisorServiceUnavailableError,
    request_advice,
)
from .services.context import build_financial_context
from .services.insights import build_deterministic_insights


class AIChatCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @method_decorator(ratelimit(key="user_or_ip", rate="8/m", method="POST", block=True))
    def post(self, request):
        serializer = AIChatCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        question = serializer.validated_data["question"]
        context, context_summary = build_financial_context(request.user)

        try:
            answer = request_advice(question=question, context=context)
        except AdvisorConfigurationError as exc:
            return Response(
                {
                    "error": "AI advisor is unavailable.",
                    "code": "ai_configuration_error",
                    "detail": str(exc),
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except AdvisorServiceUnavailableError as exc:
            return Response(
                {
                    "error": "AI advisor service is currently unavailable.",
                    "code": "ai_service_unavailable",
                    "detail": str(exc),
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        chat = AIChat.objects.create(
            user=request.user,
            question=question,
            answer=answer,
            context_summary=context_summary,
        )
        return Response(
            {
                "id": chat.id,
                "question": chat.question,
                "answer": chat.answer,
                "created_at": chat.created_at,
            },
            status=status.HTTP_201_CREATED,
        )


class AIChatListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        chats = AIChat.objects.filter(user=request.user).order_by("-created_at")
        serializer = AIChatSerializer(chats, many=True)
        return Response(serializer.data)


class AIChatDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_chat(self, pk, user):
        try:
            return AIChat.objects.get(pk=pk, user=user)
        except AIChat.DoesNotExist:
            return None

    def get(self, request, pk):
        chat = self._get_chat(pk, request.user)
        if not chat:
            return Response({"error": "Chat not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(AIChatDetailSerializer(chat).data)

    def delete(self, request, pk):
        chat = self._get_chat(pk, request.user)
        if not chat:
            return Response({"error": "Chat not found."}, status=status.HTTP_404_NOT_FOUND)
        chat.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AIInsightsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(build_deterministic_insights(request.user))
