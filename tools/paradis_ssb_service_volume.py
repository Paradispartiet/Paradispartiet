"""Bounded R09.4 public SSB service-volume reference import."""
import argparse
from pathlib import Path
from paradis_ssb_services import run

TABLES = ("11643", "12657", "12293", "11918")
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    run(parser.parse_args().output, TABLES)
