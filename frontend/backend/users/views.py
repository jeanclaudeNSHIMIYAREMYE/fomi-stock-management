from django.contrib.auth import authenticate
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.conf import settings
from django.db import models

from rest_framework import generics, status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError

from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, UserRole
from .permissions import IsAdmin
from .serializers import (
    UserReadSerializer,
    UserWriteSerializer,
)


# ============================================================
# LOGIN
# ============================================================

class LoginView(APIView):
    """Connexion d'un utilisateur avec email et mot de passe."""
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")
        if not email or not password:
            return Response(
                {"error": "Email et mot de passe requis."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request=request, email=email, password=password)
        if not user:
            return Response(
                {"error": "Identifiants invalides."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        if not user.is_active:
            return Response(
                {"error": "Ce compte est désactivé."},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserReadSerializer(user).data,
        }, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    """Envoie un lien de réinitialisation sans révéler les emails connus."""
    permission_classes = [AllowAny]

    def post(self, request):
        email = (request.data.get("email") or "").strip().lower()
        user = User.objects.filter(email=email, is_active=True).first()

        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:3000")
            reset_url = f"{frontend_url}/reset-password?uid={uid}&token={token}"
            send_mail(
                subject="Réinitialisation du mot de passe FOMI",
                message=(
                    "Utilisez ce lien pour choisir un nouveau mot de passe :\n"
                    f"{reset_url}"
                ),
                from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@fomi.local"),
                recipient_list=[user.email],
                fail_silently=False,
            )

        return Response({
            "message": "Si cette adresse est enregistrée, un lien a été envoyé."
        })


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        uid = request.data.get("uid")
        token = request.data.get("token")
        password = request.data.get("password")

        if not uid or not token or not password:
            return Response(
                {"error": "uid, token et password sont obligatoires."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(password) < 8:
            return Response(
                {"error": "Le mot de passe doit contenir au moins 8 caractères."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            user_id = urlsafe_base64_decode(uid).decode()
            user = User.objects.get(pk=user_id, is_active=True)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            user = None

        if not user or not default_token_generator.check_token(user, token):
            return Response(
                {"error": "Lien de réinitialisation invalide ou expiré."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(password)
        user.save(update_fields=["password", "updated_at"])
        return Response({"message": "Mot de passe réinitialisé avec succès."})


# ============================================================
# PROFILE
# ============================================================

class ProfileView(APIView):
    """
    Récupérer et modifier le profil
    de l'utilisateur connecté.
    """

    permission_classes = [
        IsAuthenticated
    ]

    # --------------------------------------------------------
    # GET PROFILE
    # --------------------------------------------------------

    def get(self, request):

        serializer = UserReadSerializer(
            request.user
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # --------------------------------------------------------
    # PATCH PROFILE
    # --------------------------------------------------------

    def patch(self, request):

        serializer = UserWriteSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={
                "request": request
            },
        )

        if not serializer.is_valid():

            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = serializer.save()

        return Response(
            UserReadSerializer(user).data,
            status=status.HTTP_200_OK,
        )


# ============================================================
# REGISTER
# ============================================================

class RegisterView(generics.CreateAPIView):
    """
    Inscription d'un nouvel utilisateur.

    ATTENTION :
    Cette route est publique.
    """

    permission_classes = [
        AllowAny
    ]

    queryset = User.objects.all()

    serializer_class = UserWriteSerializer

    def create(
        self,
        request,
        *args,
        **kwargs
    ):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        user = serializer.save()

        return Response(
            {
                "message": (
                    "Inscription réussie."
                ),
                "user": UserReadSerializer(
                    user
                ).data,
            },
            status=status.HTTP_201_CREATED,
        )


# ============================================================
# CHANGE PASSWORD
# ============================================================

class ChangePasswordView(APIView):
    """
    Permet à l'utilisateur connecté
    de changer son mot de passe.
    """

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        user = request.user

        old_password = request.data.get(
            "old_password"
        )

        new_password = request.data.get(
            "new_password"
        )

        # ----------------------------------------------------
        # Validation
        # ----------------------------------------------------

        if not old_password or not new_password:

            return Response(
                {
                    "error": (
                        "Ancien et nouveau "
                        "mot de passe requis."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ----------------------------------------------------
        # Vérifier ancien mot de passe
        # ----------------------------------------------------

        if not user.check_password(
            old_password
        ):

            return Response(
                {
                    "error": (
                        "Ancien mot de passe incorrect."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ----------------------------------------------------
        # Vérifier longueur
        # ----------------------------------------------------

        if len(new_password) < 8:

            return Response(
                {
                    "error": (
                        "Le nouveau mot de passe "
                        "doit contenir au moins "
                        "8 caractères."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ----------------------------------------------------
        # Changer mot de passe
        # ----------------------------------------------------

        user.set_password(
            new_password
        )

        user.save(
            update_fields=[
                "password",
                "updated_at",
            ]
        )

        return Response(
            {
                "message": (
                    "Mot de passe changé "
                    "avec succès."
                )
            },
            status=status.HTTP_200_OK,
        )


# ============================================================
# USER VIEWSET
# ============================================================

class UserViewSet(
    viewsets.ModelViewSet
):
    """
    Gestion des utilisateurs.

    ADMIN :
        - voir tous les utilisateurs
        - créer
        - modifier
        - supprimer

    Utilisateur normal :
        - voir uniquement son propre compte
    """

    queryset = User.objects.all()

    # --------------------------------------------------------
    # PERMISSIONS
    # --------------------------------------------------------

    def get_permissions(self):

        # ----------------------------------------------------
        # Lecture de son propre profil
        # ----------------------------------------------------

        if self.action in [
            "list",
            "retrieve",
        ]:

            return [
                IsAuthenticated()
            ]

        # ----------------------------------------------------
        # Création / modification / suppression
        # ----------------------------------------------------

        return [
            IsAdmin()
        ]

    # --------------------------------------------------------
    # SERIALIZER
    # --------------------------------------------------------

    def get_serializer_class(self):

        if self.action in [
            "create",
            "update",
            "partial_update",
        ]:

            return UserWriteSerializer

        return UserReadSerializer

    # --------------------------------------------------------
    # QUERYSET
    # --------------------------------------------------------

    def get_queryset(self):

        user = self.request.user

        # Superuser
        if user.is_superuser or user.role == UserRole.ADMIN:
            queryset = User.objects.all()
            role = self.request.query_params.get("role")
            is_active = self.request.query_params.get("is_active")
            search = self.request.query_params.get("search")

            if role:
                queryset = queryset.filter(role=role)
            if is_active is not None:
                queryset = queryset.filter(is_active=is_active.lower() == "true")
            if search:
                queryset = queryset.filter(
                    models.Q(email__icontains=search)
                    | models.Q(first_name__icontains=search)
                    | models.Q(last_name__icontains=search)
                )
            return queryset

        # Utilisateur normal
        return User.objects.filter(
            id=user.id
        )

    # --------------------------------------------------------
    # CREATE
    # --------------------------------------------------------

    def perform_create(
        self,
        serializer
    ):

        serializer.save()

    # --------------------------------------------------------
    # UPDATE
    # --------------------------------------------------------

    def perform_update(
        self,
        serializer
    ):

        serializer.save()

    # --------------------------------------------------------
    # DELETE
    # --------------------------------------------------------

    def perform_destroy(
        self,
        instance
    ):
        if instance.pk == self.request.user.pk:
            raise ValidationError(
                "Un administrateur ne peut pas supprimer son propre compte."
            )

        instance.delete()
