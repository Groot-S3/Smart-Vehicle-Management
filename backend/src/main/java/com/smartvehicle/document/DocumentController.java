package com.smartvehicle.document;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final List<DocumentRecord> docs = new CopyOnWriteArrayList<>(List.of(
        new DocumentRecord("doc-1", "Commercial Vehicle Registration Certificate (RC)", "TN 38 AB 1234", DocumentRecord.Type.RC, "RC-TN38-2024-9901", "2024-03-20", "2039-03-20", DocumentRecord.Status.VALID, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"),
        new DocumentRecord("doc-2", "Comprehensive Commercial Insurance", "TN 38 AB 1234", DocumentRecord.Type.INSURANCE, "POL-ICICI-88210", "2025-08-30", "2026-08-30", DocumentRecord.Status.EXPIRING_SOON, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"),
        new DocumentRecord("doc-3", "Pollution Under Control (PUC)", "TN 09 CZ 7821", DocumentRecord.Type.PUC_CERTIFICATE, "PUC-CH-2026-081", "2026-02-25", "2026-08-25", DocumentRecord.Status.EXPIRING_SOON, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"),
        new DocumentRecord("doc-4", "National Goods Transport Permit", "TN 38 AB 1234", DocumentRecord.Type.PERMIT, "PERM-NAT-2024-771", "2024-04-15", "2027-04-15", DocumentRecord.Status.VALID, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"),
        new DocumentRecord("doc-5", "Commercial Heavy Vehicle Fitness", "TN 22 MN 4098", DocumentRecord.Type.FITNESS_CERTIFICATE, "FIT-TN22-2025-110", "2025-12-10", "2026-12-10", DocumentRecord.Status.VALID, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"),
        new DocumentRecord("doc-6", "Driver Heavy Vehicle Badge & License", "Arun Kumar", DocumentRecord.Type.DRIVER_LICENSE, "DL-TN38-2018-0912", "2018-05-12", "2028-05-12", DocumentRecord.Status.VALID, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"),
        new DocumentRecord("doc-7", "Third-Party Goods Liability", "TN 45 CK 5510", DocumentRecord.Type.INSURANCE, "POL-BAJAJ-55109", "2025-08-10", "2026-08-10", DocumentRecord.Status.EXPIRED, "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf")
    ));

    public List<DocumentRecord> getDocs() {
        return docs;
    }

    @GetMapping
    public List<DocumentRecord> list() {
        return docs;
    }

    @PostMapping
    public ResponseEntity<DocumentRecord> create(@RequestBody DocumentRecord request) {
        String newId = "doc-" + (docs.size() + 1);
        DocumentRecord doc = new DocumentRecord(
            newId,
            request.title() != null ? request.title() : "Fleet Document",
            request.vehicleNumber() != null ? request.vehicleNumber() : "TN 38 AB 1234",
            request.docType() != null ? request.docType() : DocumentRecord.Type.INSURANCE,
            request.documentNumber() != null ? request.documentNumber() : "DOC-" + System.currentTimeMillis(),
            request.issueDate() != null ? request.issueDate() : "2026-01-01",
            request.expiryDate() != null ? request.expiryDate() : "2027-01-01",
            request.status() != null ? request.status() : DocumentRecord.Status.VALID,
            request.fileUrl() != null ? request.fileUrl() : "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
        );
        docs.add(0, doc);
        return ResponseEntity.status(HttpStatus.CREATED).body(doc);
    }
}
