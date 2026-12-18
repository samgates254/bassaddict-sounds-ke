"""Create account notifications from actual workshop changes."""
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import WarrantyRecord, CustomerNotification
from apps.enquiries.models import Enquiry


@receiver(pre_save, sender=Enquiry)
def remember_enquiry(sender, instance, **kwargs):
    instance._previous = sender.objects.filter(pk=instance.pk).values("status", "owner_response", "offered_price").first() if instance.pk else None


@receiver(post_save, sender=Enquiry)
def notify_enquiry(sender, instance, created, **kwargs):
    if not instance.customer_id or created:
        return
    previous = getattr(instance, "_previous", None)
    if previous and any(previous[k] != getattr(instance, k) for k in previous):
        CustomerNotification.objects.create(customer_id=instance.customer_id,
            message=f"Workshop updated enquiry #{instance.pk}.", destination="/account/enquiries")


@receiver(post_save, sender=WarrantyRecord)
def notify_warranty(sender, instance, created, **kwargs):
    if created:
        CustomerNotification.objects.create(customer_id=instance.customer_id,
            message=f"Warranty record {instance.reference} was added.", destination="/account/warranties")
