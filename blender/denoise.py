"""Intel Open Image Denoise, straight from the copy that ships inside bpy."""
import ctypes as C, glob, os
import numpy as np
import bpy

_l = None


def denoise(img, albedo=None):
    global _l
    if _l is None:
        # bpy.__file__ sits a few folders below the package root that holds lib/
        root = bpy.__file__
        while not glob.glob(os.path.join(root, 'lib', 'libOpenImageDenoise.so*')):
            root = os.path.dirname(root)
            if root == '/':
                raise FileNotFoundError('OpenImageDenoise was not found inside bpy')
        root = os.path.join(root, 'lib')
        _l = C.CDLL(sorted(glob.glob(os.path.join(root, 'libOpenImageDenoise.so*')))[0], mode=C.RTLD_GLOBAL)
        for f in ('oidnNewDevice', 'oidnNewFilter'):
            getattr(_l, f).restype = C.c_void_p
    dev = C.c_void_p(_l.oidnNewDevice(C.c_int(0)))
    _l.oidnCommitDevice(dev)
    flt = C.c_void_p(_l.oidnNewFilter(dev, b'RT'))
    h, w = img.shape[:2]
    keep = [np.ascontiguousarray(img, np.float32)]
    out = np.empty_like(keep[0])
    z = C.c_size_t

    def image(name, a):
        _l.oidnSetSharedFilterImage(flt, name, a.ctypes.data_as(C.c_void_p), C.c_int(3), z(w), z(h), z(0), z(0), z(0))
    image(b'color', keep[0])
    if albedo is not None:
        keep.append(np.ascontiguousarray(np.clip(albedo, 0, 1), np.float32))
        image(b'albedo', keep[1])
    image(b'output', out)
    _l.oidnSetFilterBool(flt, b'hdr', C.c_bool(True))
    _l.oidnCommitFilter(flt)
    _l.oidnExecuteFilter(flt)
    msg = C.c_char_p()
    if _l.oidnGetDeviceError(dev, C.byref(msg)):
        raise RuntimeError(msg.value)
    _l.oidnReleaseFilter(flt)
    _l.oidnReleaseDevice(dev)
    return out
