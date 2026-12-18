"""Model-specific values transcribed from Pioneer documentation.

These records establish specifications for the named model only. They do not
establish stock, price, authenticity of a particular unit or vehicle fitment.
"""
PIONEER_SPECS = {
    "pioneer-ts-a6986s": {
        "model": "TS-A6968S",
        "source": "https://pioneercarentertainment.com/products/ts-a6968s/",
        "specs": {"Speaker size": "6 x 9 inch", "Type": "4-way speaker",
                  "Maximum input power": "450 W", "RMS power": "90 W",
                  "Impedance": "4 Ω", "Sensitivity": "92 dB (1 W / 1 m)",
                  "Frequency response": "29 Hz - 28 kHz", "Mounting depth": "72 mm",
                  "Cut-out dimensions": "153 x 222 mm"},
    },
    "pioneer-ts-w312d4": {
        "model": "TS-W312D4",
        "source": "https://pioneercarentertainment.com/products/ts-w312d4/",
        "specs": {"Subwoofer size": "30 cm (12 inch)", "RMS power": "500 W",
                  "Maximum input power": "1600 W", "Impedance": "Dual 4 Ohm (4 Ω per coil)",
                  "Sensitivity": "92 dB (1 W / 1 m)", "Frequency response": "20 Hz - 1.6 kHz",
                  "Mounting depth": "157 mm", "Cut-out diameter": "283 mm",
                  "Resonance frequency": "37 Hz", "Xmax": "11.3 mm",
                  "Recommended enclosure volume": "35.4 liters"},
    },
    "pioneer-ts-6900pro": {
        "model": "TS-6900PRO",
        "source": "https://pioneer-car.eu/ts-6900pro/ts-6900pro",
        "specs": {"Speaker size": "6 x 9 inch", "Type": "2-way coaxial",
                  "Maximum input power": "600 W", "Nominal input power": "100 W",
                  "Impedance": "4 Ω", "Sensitivity": "92 dB",
                  "Frequency response": "29 Hz - 40 kHz", "Mounting depth": "89 mm"},
    },
    "pioneer-ts-z65f": {
        "model": "TS-Z65F",
        "source": "https://pioneer-car.eu/media/54/26/b3/1729255101/24-C-AUTUMN-PR_WEB.pdf#page=20",
        "specs": {"Speaker size": "17 cm", "Type": "2-way coaxial",
                  "Maximum input power": "330 W", "RMS power": "110 W",
                  "Impedance": "4 Ω", "Sensitivity": "85 dB", "Mounting depth": "65 mm"},
    },
    "pioneer-ts-w3254-sub": {
        "model": "TS-W32S4",
        "source": "https://pioneer-car.eu/uk/asset/user_manuals/UPLOAD_ID_19239/23426f96952eb68734eafc75c7bf64a6953aadb2/#page=2",
        "specs": {"Subwoofer size": "30 cm (12 inch)", "RMS power": "400 W",
                  "Maximum input power": "1500 W", "Impedance": "Single 4 Ohm (4 Ω SVC)",
                  "Sensitivity": "90 dB", "Frequency response": "22 Hz - 1.6 kHz"},
    },
    "pioneer-gm-a6704": {
        "model": "GM-A6704",
        "source": "https://pioneer-car.eu/uk/gm-a6704/gm-a6704",
        "specs": {"Channels": "4", "Continuous power (4 Ohm)": "60 W x 4 channels",
                  "Continuous power (2 Ohm)": "95 W x 4 channels",
                  "Bridged continuous power (4 Ohm)": "190 W x 2 channels",
                  "Load impedance capability": "2-8 Ω", "Dimensions": "356 x 60 x 215 mm",
                  "Frequency response": "10 Hz - 70 kHz"},
    },
}


def apply_manufacturer_specs(product):
    """Apply only to an exact model and brand match. Caller controls persistence."""
    entry = PIONEER_SPECS.get(product.slug)
    if not entry or product.brand.casefold() != "pioneer" or product.model_number.casefold() != entry["model"].casefold():
        return False
    product.specifications = entry["specs"].copy()
    product.specification_source = entry["source"]
    product.specifications_verified = True
    return True
