from rest_framework import serializers
from .models import ModelHandler, Capture

class StartSessionSerializer(serializers.Serializer):
    host_app_id = serializers.CharField(max_length=255)
    product_id = serializers.CharField(max_length=255)
    product_name = serializers.CharField(max_length=255)
    model_url = serializers.CharField(max_length=500)
    scale = serializers.FloatField(required=False, default=1.0)
    rotation = serializers.FloatField(required=False, default=0)


class ModelHandlerSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelHandler
        fields = ['model_url', 'scale', 'rotation']


class CaptureSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    product_name = serializers.CharField(source='session.product_name', read_only=True, default=None)
    host_app_id = serializers.CharField(source='session.host_app_id', read_only=True, default=None)

    class Meta:
        model = Capture
        fields = ['capture_id', 'session', 'image_url', 'timestamp', 'product_name', 'host_app_id']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.captured_image:
            return request.build_absolute_uri(obj.captured_image.url)
        return None


# from rest_framework import serializers
# from .models import ARSession, ModelHandler, Capture

# # For the Start AR Session endpoint
# class StartSessionSerializer(serializers.Serializer):
#     host_app_id = serializers.CharField(max_length=255)
#     product_id = serializers.CharField(max_length=255)
#     product_name = serializers.CharField(max_length=255)
#     model_url = serializers.URLField(max_length=500)
#     scale = serializers.FloatField(default=1.0)

# class ModelHandlerSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = ModelHandler
#         fields = ['model_url', 'scale', 'rotation']

# class CaptureSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Capture
#         fields = ['capture_id', 'session', 'captured_image', 'timestamp']
