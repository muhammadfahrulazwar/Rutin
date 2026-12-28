package id.rutin.app;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.util.UUID;

public final class RecapProvider extends ContentProvider {
    private static final String AUTHORITY = "id.rutin.app.recap";

    static Uri write(Context context, String data) throws IOException {
        File dir = new File(context.getCacheDir(), "recaps");
        if (!dir.mkdirs() && !dir.isDirectory()) throw new IOException();
        File[] old = dir.listFiles();
        if (old != null) for (File file : old) {
            if (file.lastModified() < System.currentTimeMillis() - 86400000L) file.delete();
        }
        File file = new File(dir, UUID.randomUUID() + ".png");
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(android.util.Base64.decode(data, 0));
        }
        return new Uri.Builder().scheme("content").authority(AUTHORITY).appendPath(file.getName()).build();
    }

    private File resolve(Uri uri) {
        String name = uri.getLastPathSegment();
        if (name == null || !name.matches("[0-9a-f-]{36}[.]png")) throw new IllegalArgumentException();
        return new File(getContext().getCacheDir(), "recaps/" + name);
    }

    public boolean onCreate() { return true; }
    public String getType(Uri uri) { return "image/png"; }

    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(resolve(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    public Cursor query(Uri uri, String[] columns, String selection, String[] args, String sort) {
        File file = resolve(uri);
        if (columns == null) columns = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columns);
        MatrixCursor.RowBuilder row = cursor.newRow();
        for (String column : columns) {
            if (OpenableColumns.DISPLAY_NAME.equals(column)) row.add("rutin-rekap.png");
            else if (OpenableColumns.SIZE.equals(column)) row.add(file.length());
            else row.add(null);
        }
        return cursor;
    }

    public Uri insert(Uri uri, ContentValues v) { throw new UnsupportedOperationException(); }
    public int update(Uri uri, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
    public int delete(Uri uri, String s, String[] a) { throw new UnsupportedOperationException(); }
}
