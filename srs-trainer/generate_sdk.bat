@echo off
echo ============================================
echo  SRS Trainer - SDK Generation
echo ============================================
echo.
echo IMPORTANT: The backend must be running on http://localhost:8000
echo            before executing this script.
echo.

where openapi-generator-cli >nul 2>nul
if errorlevel 1 (
    echo openapi-generator-cli not found. Installing...
    npm install -g @openapitools/openapi-generator-cli
)

echo Generating Python SDK from OpenAPI spec...
openapi-generator-cli generate ^
    -i http://localhost:8000/openapi.json ^
    -g python ^
    -o srs_sdk ^
    --package-name srs_sdk

if errorlevel 1 (
    echo ERROR: SDK generation failed. Make sure the backend is running.
    exit /b 1
)

echo.
echo SDK generated in the srs_sdk\ directory.
echo.
echo Install it with:
echo   pip install -e srs_sdk
echo.
echo Then run the usage example:
echo   python sdk_usage.py
echo ============================================
