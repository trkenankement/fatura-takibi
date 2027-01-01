"""Home Assistant's real version parser understands stable and beta CalVer."""
from awesomeversion import AwesomeVersion


def test_calver():
    stable = AwesomeVersion("2027.01")
    beta = AwesomeVersion("2027.01.0b42")
    assert stable.valid and not stable.beta
    assert beta.valid and beta.beta
    assert beta < stable
    assert stable > AwesomeVersion("2.0.1")
    assert AwesomeVersion("2027.02") > stable
