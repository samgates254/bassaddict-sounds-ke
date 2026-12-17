from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("catalog", "0001_initial"),
    ]
    operations = [
        migrations.CreateModel(
            name="VehicleFitment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("make", models.CharField(max_length=100)),
                ("model", models.CharField(max_length=100)),
                ("year", models.PositiveSmallIntegerField()),
                ("variant", models.CharField(blank=True, max_length=120)),
                ("notes", models.TextField(help_text="Verified mounting and integration requirements.")),
                ("verified", models.BooleanField(default=False)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("product", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="fitments", to="catalog.product")),
            ],
            options={"ordering": ["make", "model", "year", "product__name"]},
        ),
        migrations.AddConstraint(
            model_name="vehiclefitment",
            constraint=models.UniqueConstraint(fields=("product", "make", "model", "year", "variant"), name="unique_vehicle_fitment"),
        ),
        migrations.CreateModel(
            name="WarrantyRecord",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("reference", models.CharField(max_length=80, unique=True)),
                ("serial_number", models.CharField(blank=True, max_length=120)),
                ("installed_on", models.DateField()),
                ("expires_on", models.DateField()),
                ("terms", models.TextField(blank=True)),
                ("revoked", models.BooleanField(default=False)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("customer", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="warranty_records", to=settings.AUTH_USER_MODEL)),
                ("product", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="catalog.product")),
            ],
            options={"ordering": ["-installed_on", "reference"]},
        ),
    ]
