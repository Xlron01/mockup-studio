$outFile = "c:\tmp\mockup-studio\PROJECT_AUDIT_FULL.md"
Out-File -FilePath $outFile -Encoding utf8 -InputObject "# PROJECT AUDIT FULL DUMP
"

Add-Content -Path $outFile -Value "## 1. JS Modules
"
$jsFiles = Get-ChildItem -Path c:\tmp\mockup-studio\app\static\js\mockup-studio -Filter "*.js" -Recurse
foreach ($js in $jsFiles) {
    Add-Content -Path $outFile -Value "
### $($js.FullName)
"
    Add-Content -Path $outFile -Value "```javascript"
    Get-Content $js.FullName | Add-Content -Path $outFile
    Add-Content -Path $outFile -Value "```
"
}

Add-Content -Path $outFile -Value "
## 2. mockup_studio.html
"
Add-Content -Path $outFile -Value "```html"
Get-Content c:\tmp\mockup-studio\app\templates\mockup_studio.html | Add-Content -Path $outFile
Add-Content -Path $outFile -Value "```
"

Add-Content -Path $outFile -Value "
## 3. All Project Files
"
Add-Content -Path $outFile -Value "```text"
Get-ChildItem -Path c:\tmp\mockup-studio -Recurse -File | Select-Object -ExpandProperty FullName | Add-Content -Path $outFile
Add-Content -Path $outFile -Value "```
"

Add-Content -Path $outFile -Value "
## 4. Documentation Files
"
$docFiles = Get-ChildItem -Path c:\tmp\mockup-studio -Filter "*.md" -Recurse
foreach ($doc in $docFiles) {
    if ($doc.FullName -ne $outFile) {
        Add-Content -Path $outFile -Value "
### $($doc.Name)
"
        Add-Content -Path $outFile -Value "```markdown"
        Get-Content $doc.FullName | Add-Content -Path $outFile
        Add-Content -Path $outFile -Value "```
"
    }
}

Add-Content -Path $outFile -Value "
## 6. Current State Object (state.js)
"
Add-Content -Path $outFile -Value "```javascript"
Get-Content c:\tmp\mockup-studio\app\static\js\mockup-studio\state.js | Add-Content -Path $outFile
Add-Content -Path $outFile -Value "```
"
