package id.rutin.app;

import android.util.AtomicFile;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

final class ProgressStore {
    private final AtomicFile file;

    ProgressStore(File directory) {
        file = new AtomicFile(new File(directory, "progress.json.gz"));
    }

    synchronized boolean save(String json) {
        FileOutputStream out = null;
        try {
            out = file.startWrite();
            try (GZIPOutputStream gzip = new GZIPOutputStream(new FilterOutputStream(out) {
                @Override public void close() throws IOException { flush(); }
            })) {
                gzip.write(json.getBytes(StandardCharsets.UTF_8));
            }
            file.finishWrite(out);
            return true;
        } catch (IOException error) {
            file.failWrite(out);
            return false;
        }
    }

    synchronized String read() {
        try (InputStream input = file.openRead();
             GZIPInputStream gzip = new GZIPInputStream(input);
             ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int count;
            while ((count = gzip.read(buffer)) != -1) bytes.write(buffer, 0, count);
            return bytes.toString("UTF-8");
        } catch (FileNotFoundException missing) {
            return "";
        } catch (IOException error) {
            return null;
        }
    }
}
