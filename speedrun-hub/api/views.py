from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema

from core.services.speedrun_api import get_client

from .serializers import (
    LoginSerializer,
    RegisterSerializer,
    TokenSerializer,
    UserSerializer,
)


class ApiRootView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, format=None):
        return Response(
            {
                "auth/register/": "Create a user account",
                "auth/login/": "Obtain an authentication token",
                "auth/me/": "Current authenticated user",
                "games/": "Search and list Speedrun.com games",
                "games/<id>/": "Game details",
                "games/<id>/categories/": "Categories for a game",
                "swagger": "http://localhost:8000/swagger/",
            }
        )


class RegisterView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    @swagger_auto_schema(request_body=RegisterSerializer, responses={201: TokenSerializer})
    def post(self, request, format=None):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = Token.objects.get(user=user)
        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
                "detail": "User registered successfully.",
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    @swagger_auto_schema(request_body=LoginSerializer, responses={200: TokenSerializer})
    def post(self, request, format=None):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(responses={200: UserSerializer})
    def get(self, request, format=None):
        return Response(UserSerializer(request.user).data)


class GamesView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, format=None):
        name = (request.query_params.get("name") or "").strip()
        try:
            limit = int(request.query_params.get("limit", 12))
        except (TypeError, ValueError):
            limit = 12
        try:
            offset = int(request.query_params.get("offset", 0))
        except (TypeError, ValueError):
            offset = 0

        result = get_client().get_games(
            query=name or None, limit=limit, offset=offset
        )
        if not result["ok"]:
            code = result.get("status_code") or 502
            return Response(
                {"detail": result["error"]},
                status=code if 400 <= code < 600 else 502,
            )

        return Response(
            {
                "count": result["total"],
                "next": (f"?limit={limit}&offset={offset + limit}" if result.get("has_next") else None),
                "previous": (f"?limit={limit}&offset={max(0, offset - limit)}" if offset else None),
                "results": result["data"],
            }
        )


class GameDetailView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, game_id, format=None):
        result = get_client().get_game(game_id)
        if not result["ok"]:
            code = result.get("status_code") or 502
            return Response(
                {"detail": result["error"]},
                status=code if 400 <= code < 600 else 502,
            )
        return Response(result["data"])


class GameCategoriesView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, game_id, format=None):
        result = get_client().get_categories(game_id)
        if not result["ok"]:
            code = result.get("status_code") or 502
            return Response(
                {"detail": result["error"]},
                status=code if 400 <= code < 600 else 502,
            )
        return Response({"count": result["total"], "results": result["data"]})
