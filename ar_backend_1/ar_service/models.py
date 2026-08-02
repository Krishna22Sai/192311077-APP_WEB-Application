import uuid
from django.db import models
from django.utils import timezone

class ARSession(models.Model):
    session_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    host_app_id = models.CharField(max_length=255)
    product_id = models.CharField(max_length=255)
    product_name = models.CharField(max_length=255)

    is_active = models.BooleanField(default=True)
    created_time = models.DateTimeField(default=timezone.now)
    ended_time = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.product_name} - {self.session_id}"


class ModelHandler(models.Model):
    session = models.OneToOneField(
        ARSession,
        on_delete=models.CASCADE,
        related_name='model_handler'
    )
    model_url = models.URLField(max_length=500)
    scale = models.FloatField(default=1.0)
    rotation = models.FloatField(default=0.0)

    def __str__(self):
        return f"Model for {self.session.session_id}"


class Capture(models.Model):
    capture_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        ARSession,
        on_delete=models.CASCADE,
        related_name='captures'
    )
    captured_image = models.ImageField(upload_to='captures/')
    timestamp = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"Capture {self.capture_id}"

# import uuid
# from django.db import models

# class ARSession(models.Model):
#     session_id = models.CharField(max_length=100, primary_key=True, default=uuid.uuid4, editable=False)
#     host_app_id = models.CharField(max_length=255)
#     product_id = models.CharField(max_length=255)
#     product_name = models.CharField(max_length=255)
#     created_time = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return f"{self.product_name} - {self.session_id}"

# class ModelHandler(models.Model):
#     # One session handles one product model visualization instance
#     session = models.OneToOneField(ARSession, on_delete=models.CASCADE, related_name='model_handler')
#     model_url = models.URLField(max_length=500)
#     scale = models.FloatField(default=1.0)
#     rotation = models.FloatField(default=0.0)

#     def __str__(self):
#         return f"Model for {self.session.session_id}"

# class Capture(models.Model):
#     capture_id = models.CharField(max_length=100, primary_key=True, default=uuid.uuid4, editable=False)
#     session = models.ForeignKey(ARSession, on_delete=models.CASCADE, related_name='captures')
#     captured_image = models.ImageField(upload_to='captures/')
#     timestamp = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return f"Capture {self.capture_id} at {self.timestamp}"
