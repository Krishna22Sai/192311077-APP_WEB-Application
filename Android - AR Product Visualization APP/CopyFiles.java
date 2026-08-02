import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.io.File;

public class CopyFiles {
    public static void main(String[] args) {
        try {
            String srcDir = "C:\\Users\\bojja\\.gemini\\antigravity\\brain\\208936da-ce4a-4de8-97c9-cdc2579748c7\\";
            String destDir = "C:\\Users\\bojja\\AndroidStudioProjects\\MyApplication\\app\\src\\main\\res\\drawable\\";
            
            // Create drawable directory if missing
            new File(destDir).mkdirs();

            String[][] mappings = {
                {"img_chair_1774927478897.png", "img_chair.png"},
                {"img_sofa_1774927498676.png", "img_sofa.png"},
                {"img_table_1774927513435.png", "img_table.png"},
                {"img_laptop_1774927531465.png", "img_laptop.png"},
                {"img_lamp_1774927546900.png", "img_lamp.png"}
            };

            for (String[] map : mappings) {
                Path src = Paths.get(srcDir + map[0]);
                Path dest = Paths.get(destDir + map[1]);
                System.out.println("Copying " + map[0] + " to " + map[1]);
                Files.copy(src, dest, StandardCopyOption.REPLACE_EXISTING);
            }
            System.out.println("Images injected natively into Android drawable folder successfully!");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
