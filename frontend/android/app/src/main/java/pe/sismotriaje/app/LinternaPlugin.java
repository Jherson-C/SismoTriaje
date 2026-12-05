package pe.sismotriaje.app;

import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Enciende el flash como linterna. En el WebView del APK la cámara web no deja usar el flash,
// por eso se hace en nativo. setTorchMode no necesita permiso de cámara.
@CapacitorPlugin(name = "Linterna")
public class LinternaPlugin extends Plugin {

    @PluginMethod
    public void cambiar(PluginCall call) {
        boolean encendida = Boolean.TRUE.equals(call.getBoolean("encendida", false));
        try {
            CameraManager camaras = (CameraManager) getContext().getSystemService(Context.CAMERA_SERVICE);
            for (String id : camaras.getCameraIdList()) {
                Boolean tieneFlash = camaras.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (Boolean.TRUE.equals(tieneFlash)) {
                    camaras.setTorchMode(id, encendida);
                    call.resolve();
                    return;
                }
            }
            call.reject("Este celular no tiene flash");
        } catch (Exception e) {
            call.reject("No se pudo usar el flash: " + e.getMessage());
        }
    }
}
