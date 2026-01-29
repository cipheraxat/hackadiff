from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'candidates', views.CandidateViewSet)
router.register(r'documents', views.DocumentViewSet)
router.register(r'leads', views.LeadViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('add-lead/', views.add_lead, name='add_lead'),
]