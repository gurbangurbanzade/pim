import { useState } from "react";
import Dropzone from "react-dropzone";
import { FileDown } from "lucide-react";

type ExcelFileUploadProps = {
  onChange: (file: File | null) => void;
  title: string;
};

const ExcelFileUpload = ({ onChange, title }: ExcelFileUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleAcceptedFiles(files: File[]) {
    if (files.length > 0) {
      const file = files[0];
      const validMimeTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "application/xml",
        "text/xml",
        "text/csv", // <-- Add this line
        "application/csv", // <-- Add this line
      ];

      if (validMimeTypes.includes(file.type)) {
        setSelectedFile(file);
        setErrorMessage(null);
        onChange(file);
      } else {
        setSelectedFile(null);
        setErrorMessage("Sadece Excel ve XML dosyaları (.xlsx, .xls, .xml) kabul edilir.");
      }
    }
  }

  return (
    <form>
      <Dropzone
        accept={{
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
          "application/vnd.ms-excel": [".xls"],
          "text/xml": [".xml"],
          "text/csv": [".csv"], // <-- Add this line
          "application/csv": [".csv"], // <-- Some browsers use this MIME type
        }}
        onDrop={(acceptedFiles) => handleAcceptedFiles(acceptedFiles)}
        multiple={false}
      >
        {({ getRootProps, getInputProps, isDragActive }) => (
          <div
            className={`dropzone dz-clickable ${isDragActive ? "hover" : ""}`}
          >
            <div className="dz-message needsclick" {...getRootProps()}>
              <input {...getInputProps()} />
              <div className="mb-3">
                <FileDown
                  style={{
                    width: "80px",
                    height: "40px",
                  }}
                />
              </div>
              <h4>{title}</h4>
            </div>
          </div>
        )}
      </Dropzone>
      {errorMessage && (
        <div className="text-danger mt-2">
          <small>{errorMessage}</small>
        </div>
      )}
      {selectedFile && (
        <div className="mt-3">
          <p>
            <strong>Seçilen Dosya: </strong> {selectedFile.name}
          </p>
        </div>
      )}
    </form>
  );
};

export default ExcelFileUpload;
