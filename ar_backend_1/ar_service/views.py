import base64
from django.core.files.base import ContentFile
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import ARSession, ModelHandler, Capture
from .serializers import StartSessionSerializer, ModelHandlerSerializer, CaptureSerializer

# 🔐 API Key
API_KEY = "secret123"

def check_api_key(request):
    return request.headers.get("X-API-KEY") == API_KEY


# 🚀 Start Session
class StartSessionView(APIView):
    def post(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        serializer = StartSessionSerializer(data=request.data)

        if serializer.is_valid():
            session = ARSession.objects.create(
                host_app_id=serializer.validated_data['host_app_id'],
                product_id=serializer.validated_data['product_id'],
                product_name=serializer.validated_data['product_name']
            )

            ModelHandler.objects.create(
                session=session,
                model_url=serializer.validated_data['model_url'],
                scale=serializer.validated_data.get('scale', 1.0),
                rotation=serializer.validated_data.get('rotation', 0)
            )

            return Response({
                "session_id": session.session_id,
                "status": "AR session started"
            }, status=201)

        return Response(serializer.errors, status=400)


# 📦 Get Model Data
class GetModelDataView(APIView):
    def post(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        session_id = request.data.get('session_id')

        if not session_id:
            return Response({"error": "session_id required"}, status=400)

        try:
            session = ARSession.objects.get(session_id=session_id)
            model = session.model_handler
            serializer = ModelHandlerSerializer(model)

            return Response(serializer.data, status=200)

        except ARSession.DoesNotExist:
            return Response({"error": "Invalid session_id"}, status=404)


# 🎮 Update Transform
class UpdateTransformView(APIView):
    def post(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        session_id = request.data.get('session_id')

        if not session_id:
            return Response({"error": "session_id required"}, status=400)

        try:
            session = ARSession.objects.get(session_id=session_id)
            model = session.model_handler

            if 'scale' in request.data:
                model.scale = request.data['scale']

            if 'rotation' in request.data:
                model.rotation = request.data['rotation']

            model.save()

            return Response({"message": "Transform updated"}, status=200)

        except ARSession.DoesNotExist:
            return Response({"error": "Invalid session_id"}, status=404)


# 🖼️ Save Capture
class SaveCaptureView(APIView):
    def post(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        session_id = request.data.get('session_id')
        img = request.data.get('captured_image')

        if not session_id or not img:
            return Response({"error": "session_id and image required"}, status=400)

        try:
            session = ARSession.objects.get(session_id=session_id)

            # Handle base64 safely
            if isinstance(img, str):
                try:
                    if ';base64,' in img:
                        format, imgstr = img.split(';base64,')
                        ext = format.split('/')[-1]
                    else:
                        imgstr = img
                        ext = 'jpg'

                    file = ContentFile(
                        base64.b64decode(imgstr),
                        name=f'capture.{ext}'
                    )

                except Exception:
                    return Response({"error": "Invalid image format"}, status=400)
            else:
                file = img

            capture = Capture.objects.create(
                session=session,
                captured_image=file
            )

            return Response({
                "message": "Capture saved",
                "image_url": capture.captured_image.url
            }, status=201)

        except ARSession.DoesNotExist:
            return Response({"error": "Invalid session"}, status=404)


# 📂 List Captures
class ListCapturesView(APIView):
    def get(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        session_id = request.query_params.get('session_id')

        try:
            if session_id:
                captures = Capture.objects.filter(session__session_id=session_id).select_related('session')
            else:
                captures = Capture.objects.all().select_related('session')

            serializer = CaptureSerializer(
                captures,
                many=True,
                context={'request': request}
            )

            return Response(serializer.data, status=200)

        except Exception as e:
            return Response({"error": str(e)}, status=500)

# 🗑️ Delete Capture
class DeleteCaptureView(APIView):
    def delete(self, request, capture_id):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        try:
            capture = Capture.objects.get(capture_id=capture_id)
            capture.delete()
            return Response({"message": "Deleted"})
        except Capture.DoesNotExist:
            return Response({"error": "Not found"}, status=404)


# 🔚 End Session
class EndSessionView(APIView):
    def post(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        session_id = request.data.get('session_id')

        if not session_id:
            return Response({"error": "session_id required"}, status=400)

        try:
            session = ARSession.objects.get(session_id=session_id)

            session.is_active = False
            session.ended_time = timezone.now()
            session.save()

            return Response({"message": "Session ended"}, status=200)

        except ARSession.DoesNotExist:
            return Response({"error": "Invalid session"}, status=404)


# 📊 Analytics
class AnalyticsView(APIView):
    def get(self, request):

        if not check_api_key(request):
            return Response({"error": "Unauthorized"}, status=403)

        return Response({
            "total_sessions": ARSession.objects.count(),
            "total_captures": Capture.objects.count()
        })
    


# import base64
# from django.core.files.base import ContentFile
# from rest_framework import status
# from rest_framework.views import APIView
# from rest_framework.response import Response
# from .models import ARSession, ModelHandler, Capture
# from .serializers import StartSessionSerializer, ModelHandlerSerializer, CaptureSerializer

# class StartSessionView(APIView):
#     def post(self, request):
#         serializer = StartSessionSerializer(data=request.data)
#         if serializer.is_valid():
#             # Create the ARSession
#             session = ARSession.objects.create(
#                 host_app_id=serializer.validated_data['host_app_id'],
#                 product_id=serializer.validated_data['product_id'],
#                 product_name=serializer.validated_data['product_name']
#             )
            
#             # Create the ModelHandler
#             ModelHandler.objects.create(
#                 session=session,
#                 model_url=serializer.validated_data['model_url'],
#                 scale=serializer.validated_data.get('scale', 1.0)
#             )
            
#             return Response({
#                 "session_id": session.session_id,
#                 "status": "AR session started"
#             }, status=status.HTTP_201_CREATED)
#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# class GetModelDataView(APIView):
#     def post(self, request):
#         session_id = request.data.get('session_id')
#         if not session_id:
#             return Response({"error": "session_id is required"}, status=status.HTTP_400_BAD_REQUEST)
            
#         try:
#             session = ARSession.objects.get(session_id=session_id)
#             model_handler = session.model_handler
#             serializer = ModelHandlerSerializer(model_handler)
            
#             # The API needs to return exactly what was listed in requirements: model_url, scale, rotation
#             return Response({
#                 "model_url": serializer.data['model_url'],
#                 "scale": serializer.data['scale'],
#                 "rotation": serializer.data['rotation']
#             }, status=status.HTTP_200_OK)
            
#         except ARSession.DoesNotExist:
#             return Response({"error": "Invalid session_id"}, status=status.HTTP_404_NOT_FOUND)
#         except Exception as e:
#             return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# class SaveCaptureView(APIView):
#     def post(self, request):
#         session_id = request.data.get('session_id')
#         captured_image_data = request.data.get('captured_image')
        
#         if not session_id or not captured_image_data:
#             return Response({"error": "session_id and captured_image are required"}, status=status.HTTP_400_BAD_REQUEST)
            
#         try:
#             session = ARSession.objects.get(session_id=session_id)
            
#             # Handle base64 image data
#             if isinstance(captured_image_data, str) and ';base64,' in captured_image_data:
#                 format, imgstr = captured_image_data.split(';base64,')
#                 ext = format.split('/')[-1]
#                 data = ContentFile(base64.b64decode(imgstr), name=f'{session_id}_capture.{ext}')
#             elif isinstance(captured_image_data, str):
#                 # Attempt to decode as pure base64 without prefix
#                 data = ContentFile(base64.b64decode(captured_image_data), name=f'{session_id}_capture.jpg')
#             else:
#                 # If uploaded file via multipart/form-data
#                 data = captured_image_data
                
#             Capture.objects.create(
#                 session=session,
#                 captured_image=data
#             )
            
#             return Response({"message": "Capture saved successfully"}, status=status.HTTP_201_CREATED)
#         except ARSession.DoesNotExist:
#             return Response({"error": "Invalid session_id"}, status=status.HTTP_404_NOT_FOUND)

# class ListCapturesView(APIView):
#     def get(self, request):
#         captures = Capture.objects.all().order_by('-timestamp')
#         serializer = CaptureSerializer(captures, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
