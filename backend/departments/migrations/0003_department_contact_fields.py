from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("departments", "0002_alter_department_code_alter_department_name"),
    ]

    operations = [
        migrations.AddField(
            model_name="department",
            name="location",
            field=models.CharField(blank=True, max_length=255, null=True, verbose_name="Localisation"),
        ),
        migrations.AddField(
            model_name="department",
            name="phone",
            field=models.CharField(blank=True, max_length=20, null=True, verbose_name="Téléphone"),
        ),
        migrations.AddField(
            model_name="department",
            name="email",
            field=models.EmailField(blank=True, max_length=254, null=True, verbose_name="Email"),
        ),
    ]
