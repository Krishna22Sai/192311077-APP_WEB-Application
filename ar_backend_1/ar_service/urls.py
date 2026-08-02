from django.urls import path
from .views import *

urlpatterns = [
    path('session/start/', StartSessionView.as_view()),
    path('session/end/', EndSessionView.as_view()),

    path('model/load/', GetModelDataView.as_view()),
    path('model/update/', UpdateTransformView.as_view()),

    path('capture/save/', SaveCaptureView.as_view()),
    path('capture/list/', ListCapturesView.as_view()),
    path('capture/delete/<str:capture_id>/', DeleteCaptureView.as_view()),

    path('analytics/', AnalyticsView.as_view()),
]


# from django.urls import path
# from .views import StartSessionView, GetModelDataView, SaveCaptureView, ListCapturesView

# urlpatterns = [
#     path('session/start/', StartSessionView.as_view(), name='session-start'),
#     path('model/load/', GetModelDataView.as_view(), name='model-load'),
#     path('capture/save/', SaveCaptureView.as_view(), name='capture-save'),
#     path('capture/list/', ListCapturesView.as_view(), name='capture-list'),
# ]
