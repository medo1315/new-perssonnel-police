import pandas as pd
import sys
import traceback
import msoffcrypto
import io

file_path = r"D:\كشف مفصل بافراد قوة الادارة .xlsx"
output_csv = "import_ready.csv"
password = "011"

print(f"Reading file: {file_path}")

try:
    decrypted_workbook = io.BytesIO()

    with open(file_path, "rb") as file:
        office_file = msoffcrypto.OfficeFile(file)
        office_file.load_key(password=password)
        office_file.decrypt(decrypted_workbook)

    # Reset pointer
    decrypted_workbook.seek(0)
    
    # Read with openpyxl explicitly, header is row 1 (0-indexed)
    df = pd.read_excel(decrypted_workbook, engine='openpyxl', header=1)

    print("Columns found:")
    for col in df.columns:
        print(f" - {col}")
    
    # Save to CSV
    df.to_csv(output_csv, index=False, encoding='utf-8-sig')
    print(f"\nSuccessfully converted to {output_csv}")

except Exception as e:
    print(f"Critical Error: {e}")
    traceback.print_exc()
    sys.exit(1)
