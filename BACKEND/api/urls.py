# api/urls.py
from django.urls import path
from .views import *
from . import views

urlpatterns = [
    path('transactions/', views.TransactionListCreateAPIView.as_view()),
    path('transactions/<uuid:id>/', views.TransactionRetrieveUpdateDestroyAPIView.as_view()),  # <-- slash ajouté
]