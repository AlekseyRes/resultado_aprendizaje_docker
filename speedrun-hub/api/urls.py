from django.urls import path

from . import views

urlpatterns = [
    path("", views.ApiRootView.as_view(), name="api-root"),
    path("auth/register/", views.RegisterView.as_view(), name="api-register"),
    path("auth/login/", views.LoginView.as_view(), name="api-login"),
    path("auth/me/", views.MeView.as_view(), name="api-me"),
    path("games/", views.GamesView.as_view(), name="api-games"),
    path("games/<str:game_id>/", views.GameDetailView.as_view(), name="api-game-detail"),
    path(
        "games/<str:game_id>/categories/",
        views.GameCategoriesView.as_view(),
        name="api-game-categories",
    ),
]
