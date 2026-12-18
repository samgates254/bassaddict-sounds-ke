"""Create private notifications from persisted workshop changes."""
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver

from apps.enquiries.models import Enquiry, EnquiryType
from .models import WarrantyRecord, ServiceRecord, CustomerNotification


def remember_fields(instance, fields, using):
    if instance.pk:
        return type(instance).objects.using(using).filter(pk=instance.pk).values(*fields).first()
    return None


def changed_fields(instance, fields, using):
    previous = getattr(instance, "_notification_previous", None)
    if previous is None:
        return set()
    current = remember_fields(instance, fields, using)
    if current is None:
        return set()
    return {field for field in fields if previous[field] != current[field]}


def notify(customer_id, message, destination, using):
    if customer_id:
        CustomerNotification.objects.using(using).create(
            customer_id=customer_id, message=message, destination=destination,
        )


ENQUIRY_FIELDS = ("status", "owner_response", "offered_price", "delivery_fee")


@receiver(pre_save, sender=Enquiry)
def remember_enquiry(sender, instance, using, raw=False, **kwargs):
    if not raw:
        instance._notification_previous = remember_fields(instance, ENQUIRY_FIELDS, using)


@receiver(post_save, sender=Enquiry)
def notify_enquiry(sender, instance, created, using, raw=False, **kwargs):
    if raw or created:
        return
    changed = changed_fields(instance, ENQUIRY_FIELDS, using)
    if not changed:
        return
    current = sender.objects.using(using).values("customer_id", "enquiry_type", "status").get(pk=instance.pk)
    destination = "/account/installations" if current["enquiry_type"] == EnquiryType.INSTALLATION else "/account/enquiries"
    if "status" in changed:
        status = current["status"]
        message = f"Workshop updated enquiry #{instance.pk} to {dict(sender._meta.get_field('status').choices).get(status, status)}."
    else:
        message = f"Workshop replied or updated the quote for enquiry #{instance.pk}."
    notify(current["customer_id"], message, destination, using)


WARRANTY_FIELDS = ("status", "expiry_date", "terms")


@receiver(pre_save, sender=WarrantyRecord)
def remember_warranty(sender, instance, using, raw=False, **kwargs):
    if not raw:
        instance._notification_previous = remember_fields(instance, WARRANTY_FIELDS, using)


@receiver(post_save, sender=WarrantyRecord)
def notify_warranty(sender, instance, created, using, raw=False, **kwargs):
    if raw:
        return
    if created:
        notify(instance.customer_id, f"Warranty record {instance.reference} was added.",
               f"/account/warranties/{instance.pk}", using)
    elif changed_fields(instance, WARRANTY_FIELDS, using):
        current = sender.objects.using(using).values("customer_id", "reference").get(pk=instance.pk)
        notify(current["customer_id"], f"Warranty record {current['reference']} was updated.",
               f"/account/warranties/{instance.pk}", using)


@receiver(post_save, sender=ServiceRecord)
def notify_service(sender, instance, created, using, raw=False, **kwargs):
    if created and not raw:
        notify(instance.customer_id, "The workshop added a service history record.",
               "/account/history", using)
