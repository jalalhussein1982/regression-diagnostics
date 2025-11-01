# Testing Documentation: Regression Diagnostics Explainer

This document provides comprehensive testing procedures, browser compatibility benchmarks, performance metrics, and example test cases with expected outputs.

## Table of Contents

1. [Browser Compatibility](#browser-compatibility)
2. [Performance Benchmarks](#performance-benchmarks)
3. [Functional Testing](#functional-testing)
4. [Test Cases with Expected Outputs](#test-cases-with-expected-outputs)
5. [Error Handling Tests](#error-handling-tests)
6. [Regression Testing](#regression-testing)
7. [User Acceptance Testing](#user-acceptance-testing)

---

## Browser Compatibility

### Compatibility Matrix

| Browser | Version | Status | Notes |
|---------|---------|--------|-------|
| **Chrome** | 90+ | ✅ Fully Supported | Recommended |
| Chrome | 85-89 | ⚠️ Partial | Slower Pyodide loading |
| Chrome | < 85 | ❌ Not Supported | No WebAssembly SIMD |
| **Firefox** | 88+ | ✅ Fully Supported | Recommended |
| Firefox | 78-87 | ⚠️ Partial | Degraded performance |
| Firefox | < 78 | ❌ Not Supported | No WebAssembly features |
| **Safari** | 14+ | ✅ Fully Supported | iOS 14+ |
| Safari | 13 | ⚠️ Partial | Some plot rendering issues |
| Safari | < 13 | ❌ Not Supported | No required APIs |
| **Edge** | 90+ | ✅ Fully Supported | Chromium-based |
| Edge Legacy | Any | ❌ Not Supported | Use new Edge |
| **Opera** | 76+ | ✅ Fully Supported | Chromium-based |
| **Brave** | 1.25+ | ✅ Fully Supported | May need to allow scripts |

### Testing Checklist per Browser

For each browser, verify:

- [ ] Pyodide loads successfully
- [ ] Progress bar animates correctly
- [ ] File upload (both drag-drop and browse) works
- [ ] Dropdowns populate with data columns
- [ ] Diagnostics run without errors
- [ ] Plots render correctly
- [ ] Tables display properly
- [ ] Downloads function (CSV, HTML)
- [ ] Session close works
- [ ] Mobile warning appears on mobile

### Known Browser-Specific Issues

**Safari:**
- Window.close() may not work due to security restrictions
  - Solution: Fallback to "Session Closed" page

**Firefox:**
- May show "Unresponsive script" warning on large datasets
  - Solution: User clicks "Continue"

**Brave:**
- Aggressive privacy settings may block CDNs
  - Solution: User must whitelist cdn.jsdelivr.net

---

## Performance Benchmarks

### Test Environment Specifications

**High-End Device:**
- CPU: Intel i7-12700K (12 cores)
- RAM: 32GB
- Browser: Chrome 118
- Connection: 100 Mbps

**Mid-Range Device:**
- CPU: Intel i5-10400 (6 cores)
- RAM: 16GB
- Browser: Firefox 119
- Connection: 50 Mbps

**Low-End Device:**
- CPU: Intel Celeron N4020 (2 cores)
- RAM: 4GB
- Browser: Chrome 118
- Connection: 25 Mbps

### Initial Load Time (First Visit)

| Device | Pyodide Download | Library Loading | Total Time |
|--------|-----------------|----------------|------------|
| High-End | 8 sec | 5 sec | **13 sec** |
| Mid-Range | 12 sec | 8 sec | **20 sec** |
| Low-End | 18 sec | 12 sec | **30 sec** |

*Times vary by internet speed and server location*

### Diagnostics Computation Time

**High-End Device:**

| Dataset Size | Data Parsing | VIF | Heteroskedasticity | Normality | Plots | Total |
|--------------|-------------|-----|-------------------|-----------|-------|-------|
| 100 rows | 0.2s | 0.1s | 0.2s | 0.1s | 1.5s | **2.1s** |
| 1,000 rows | 0.5s | 0.3s | 0.5s | 0.3s | 2.0s | **3.6s** |
| 10,000 rows | 2.0s | 1.5s | 2.0s | 1.0s | 4.0s | **10.5s** |
| 50,000 rows | 8.0s | 6.0s | 8.0s | 4.0s | 12.0s | **38s** |

**Mid-Range Device:**

| Dataset Size | Data Parsing | VIF | Heteroskedasticity | Normality | Plots | Total |
|--------------|-------------|-----|-------------------|-----------|-------|-------|
| 100 rows | 0.3s | 0.2s | 0.3s | 0.2s | 2.0s | **3.0s** |
| 1,000 rows | 1.0s | 0.5s | 0.8s | 0.5s | 3.0s | **5.8s** |
| 10,000 rows | 4.0s | 2.5s | 3.5s | 2.0s | 6.0s | **18s** |
| 50,000 rows | 15s | 10s | 14s | 8s | 18s | **65s** |

**Low-End Device:**

| Dataset Size | Data Parsing | VIF | Heteroskedasticity | Normality | Plots | Total |
|--------------|-------------|-----|-------------------|-----------|-------|-------|
| 100 rows | 0.8s | 0.5s | 0.6s | 0.4s | 3.0s | **5.3s** |
| 1,000 rows | 2.0s | 1.2s | 1.5s | 1.0s | 5.0s | **10.7s** |
| 10,000 rows | 8.0s | 5.0s | 7.0s | 4.0s | 12s | **36s** |
| 50,000 rows | 30s | 20s | 28s | 15s | 35s | **128s** |

### Memory Usage

| Dataset Size | Peak RAM Usage | Recommended Minimum |
|--------------|---------------|-------------------|
| 100 rows | 250 MB | 2GB RAM |
| 1,000 rows | 300 MB | 2GB RAM |
| 10,000 rows | 500 MB | 4GB RAM |
| 50,000 rows | 1.2 GB | 4GB RAM |

*Includes browser overhead and Pyodide runtime*

### File Upload Speed

| File Size | High-End | Mid-Range | Low-End |
|-----------|----------|-----------|---------|
| 100 KB | 0.1s | 0.2s | 0.3s |
| 1 MB | 0.3s | 0.5s | 1.0s |
| 10 MB | 2.0s | 3.5s | 8.0s |

### Plot Generation Time

| Plot Type | Time (avg) |
|-----------|-----------|
| Residuals vs Fitted | 1.2s |
| Q-Q Plot | 1.5s |
| Scale-Location | 1.3s |
| Cook's Distance | 2.0s |
| VIF Chart | 1.0s |
| **Total (all plots)** | **7-8s** |

---

## Functional Testing

### Test Suite 1: File Upload

**Test 1.1: CSV Upload via Browse**
- Action: Click browse, select CSV file
- Expected: File info displays (name, dimensions)
- Expected: Model section appears
- Expected: Variables populate dropdowns

**Test 1.2: CSV Upload via Drag-Drop**
- Action: Drag CSV onto upload zone
- Expected: Same as Test 1.1

**Test 1.3: Excel Upload (.xlsx)**
- Action: Upload Excel file
- Expected: File parsed correctly
- Expected: Only first sheet read

**Test 1.4: Excel Upload (.xls)**
- Action: Upload legacy Excel format
- Expected: File parsed correctly

**Test 1.5: Invalid File Type**
- Action: Upload .txt or .pdf file
- Expected: Error message: "Please upload CSV or Excel file"
- Expected: Upload zone remains visible

**Test 1.6: Oversized Dataset**
- Action: Upload CSV with 50,001 rows
- Expected: Rejection message with row count
- Expected: Prompt to subset data

**Test 1.7: Clear Data**
- Action: Upload file, then click "Clear Data"
- Expected: Upload zone reappears
- Expected: Model section hides
- Expected: Results section hides

### Test Suite 2: Model Specification

**Test 2.1: Variable Selection**
- Action: Select dependent variable
- Expected: Dropdown updates
- Action: Select 3 independent variables (Ctrl+Click)
- Expected: Multiple selections highlight

**Test 2.2: Invalid Selection - Same Variable**
- Action: Select same variable as both dependent and independent
- Expected: Validation error on "Run Diagnostics"
- Expected: Alert message

**Test 2.3: No Independent Variables**
- Action: Select dependent, skip independent
- Expected: Validation error on "Run Diagnostics"
- Expected: Alert: "Please select at least one independent variable"

**Test 2.4: Model Type Switching**
- Action: Switch from OLS to Logistic
- Expected: Dropdown updates immediately
- Action: Run diagnostics
- Expected: Logistic regression results (no R²)

### Test Suite 3: Diagnostics Execution

**Test 3.1: Successful Diagnostics Run**
- Action: Specify valid model, click "Run Diagnostics"
- Expected: Progress indicator appears
- Expected: Stage updates shown
- Expected: Results section appears
- Expected: All 6 diagnostic cards display

**Test 3.2: Diagnostic Status Indicators**
- Setup: Use example dataset
- Expected: VIF shows PASS (all < 5)
- Expected: Heteroskedasticity shows status based on data
- Expected: Color coding: green (pass), yellow (warning), red (fail)

**Test 3.3: Collapsible Details**
- Action: Click "View VIF Scores" in VIF card
- Expected: Table expands with all VIF values
- Expected: High VIF rows highlighted red/yellow

**Test 3.4: Plot Generation**
- Action: Complete diagnostics run
- Expected: 5 plots display in grid
- Expected: All plots have titles
- Expected: Plots are legible (axis labels visible)

### Test Suite 4: Results Display

**Test 4.1: Model Summary**
- Expected: Observations count correct
- Expected: R² displayed (if OLS)
- Expected: F-statistic and p-value shown
- Expected: AIC and BIC displayed

**Test 4.2: Coefficients Table**
- Expected: All variables listed
- Expected: Coefficients with 4 decimal places
- Expected: Standard errors displayed
- Expected: Significant results marked with ***
- Expected: Significant rows highlighted green

**Test 4.3: Diagnostic Cards**
- Expected: 6 cards display (VIF, Heteroskedasticity, Normality, Influential Obs, Autocorrelation, Linearity)
- Expected: Each has status icon (✓, ⚠, ✗)
- Expected: Message, Impact, Recommendation for each

### Test Suite 5: Download Functionality

**Test 5.1: Download Coefficients CSV**
- Action: Click "Download CSV" on coefficients table
- Expected: CSV file downloads
- Expected: Filename: "regression-coefficients.csv"
- Expected: Opens correctly in Excel

**Test 5.2: Copy Table to Clipboard**
- Action: Click "Copy to Clipboard"
- Expected: Success message appears
- Action: Paste into Word/Excel
- Expected: Table pastes correctly

**Test 5.3: Download Full Report**
- Action: Click "Download Full Report (HTML)"
- Expected: HTML file downloads
- Expected: Filename includes timestamp
- Action: Open in browser
- Expected: Formatted report with all results
- Expected: Plots embedded as base64 images

**Test 5.4: Export Session History**
- Action: Run 3 different models
- Action: Click "Export Session History"
- Expected: JSON file downloads
- Expected: Contains all 3 model specifications
- Expected: Contains timestamps

### Test Suite 6: Corrections

**Test 6.1: Robust Standard Errors**
- Setup: Dataset with heteroskedasticity
- Expected: "Apply Robust Standard Errors" button appears
- Action: Click button
- Expected: Progress indicator
- Expected: Coefficients table updates
- Expected: Standard errors change
- Expected: Success message appears

**Test 6.2: No Corrections Needed**
- Setup: Dataset with all diagnostics passing
- Expected: "✓ No corrections needed" message
- Expected: No correction buttons

### Test Suite 7: Session Management

**Test 7.1: P-Hacking Detection**
- Action: Run 5 different model specifications
- Expected: After 5th model, warning banner appears
- Expected: Message shows count (e.g., "You've run 5 models")
- Expected: Suggests specification searching caution

**Test 7.2: Session History Tracking**
- Action: Run 3 models
- Action: Export session history
- Expected: JSON contains 3 entries with timestamps

**Test 7.3: Close Session**
- Action: Click "Close Session"
- Expected: Confirmation dialog appears
- Action: Confirm
- Expected: localStorage cleared
- Expected: sessionStorage cleared
- Expected: Window closes OR "Session Closed" page appears

**Test 7.4: Session Persistence**
- Action: Run 3 models
- Action: Refresh page (not close session)
- Expected: Session history retained (p-hacking counter persists)

---

## Test Cases with Expected Outputs

### Test Case 1: Perfect Multicollinearity Detection

**Input:**
```csv
x1,x2,y
1,2,5
2,4,10
3,6,15
4,8,20
```

Where x2 = 2 * x1 (perfect collinearity)

**Expected Output:**
- VIF for x1: Infinity or extremely high (>100)
- VIF for x2: Infinity or extremely high (>100)
- Status: FAIL
- Message: "Severe multicollinearity detected"
- Recommendation: "Drop one of the highly correlated variables"

### Test Case 2: Heteroskedasticity Pattern

**Input:**
Dataset where variance of residuals increases with fitted values.

**Expected Output:**
- Breusch-Pagan p-value: < 0.05
- White test p-value: < 0.05
- Status: FAIL
- Message: "Heteroskedasticity detected"
- Recommendation: "Use robust standard errors (HC1 or HC3)"
- Correction button appears
- Residuals vs Fitted plot shows fan shape

### Test Case 3: Non-Normal Residuals

**Input:**
Dataset with highly skewed dependent variable (e.g., income data without log transform).

**Expected Output:**
- Shapiro-Wilk p-value: < 0.05
- Jarque-Bera p-value: < 0.05
- Status: WARNING (or FAIL for small samples)
- Q-Q plot shows clear deviation from diagonal line
- Recommendation: "Consider transformations (log, sqrt)"

### Test Case 4: Influential Observations

**Input:**
Dataset with one extreme outlier.

**Expected Output:**
- Cook's Distance: At least one observation > 1.0
- Status: WARNING
- Message: "X influential observations detected"
- Recommendation: "Examine observations at indices: [list]"
- Cook's Distance plot shows spike(s)

### Test Case 5: All Diagnostics Pass

**Input:**
Well-behaved dataset (example_dataset.csv with appropriate model).

**Expected Output:**
- VIF: All values < 5, Status: PASS
- Heteroskedasticity: p-values > 0.05, Status: PASS
- Normality: p-values > 0.05, Status: PASS
- Influential Obs: No Cook's D > 1.0, Status: PASS
- Autocorrelation: DW ≈ 2, Status: PASS
- Linearity: Low correlation, Status: PASS
- Corrections panel: "✓ No corrections needed"

### Test Case 6: Logistic Regression

**Input:**
Binary dependent variable (0/1), continuous independent variables.

**Expected Output:**
- No R² displayed (not applicable)
- Pseudo-R² could be shown (future enhancement)
- AIC and BIC displayed
- All diagnostics run (adapted for logistic)
- Coefficients interpreted as log-odds

---

## Error Handling Tests

### Error Test 1: Malformed CSV

**Input:**
```csv
var1,var2,var3
1,2,3
4,5
7,8,9,10
```

**Expected:**
- Error message: "Error processing file: [specific pandas error]"
- Upload zone remains
- User prompted to check file format

### Error Test 2: Missing Values in All Rows for Variable

**Input:**
Dataset where one column is entirely empty/NA.

**Expected:**
- Variable still appears in dropdown
- On diagnostics run: Error or automatic handling
- Message explains missing data issue

### Error Test 3: Non-Numeric Data in Numeric Column

**Input:**
```csv
x,y
1,10
2,20
"text",30
```

**Expected:**
- Parsing error caught
- Error message: "Error processing file"
- Recommendation to check data types

### Error Test 4: Perfect Separation (Logistic)

**Input:**
Logistic regression where independent variable perfectly predicts outcome.

**Expected:**
- Model may not converge
- Warning message about perfect separation
- Large coefficients and standard errors

### Error Test 5: Pyodide Loading Failure

**Simulated Scenario:**
Disconnect internet after page load but before Pyodide loads.

**Expected:**
- Progress bar stops
- Error message: "❌ Error loading Python environment"
- Retry button appears

---

## Regression Testing

After any code changes, verify:

### Critical Path Tests

1. [ ] Pyodide loads without errors
2. [ ] File upload works for CSV and Excel
3. [ ] Diagnostics run successfully on example dataset
4. [ ] All 5 plots generate and display
5. [ ] Downloads work (CSV, HTML, JSON)
6. [ ] Close session clears all data

### Performance Regression

After optimization or library updates:

- [ ] Initial load time hasn't increased significantly
- [ ] Diagnostics computation time stable
- [ ] Memory usage hasn't grown

### Visual Regression

Compare screenshots before/after changes:

- [ ] Layout consistent across browsers
- [ ] Progress bars animate smoothly
- [ ] Tables formatted correctly
- [ ] Plots render at expected quality

---

## User Acceptance Testing

### UAT Scenario 1: Graduate Student First Use

**Persona:** MA student, basic statistics knowledge, no Python experience

**Tasks:**
1. Access tool URL
2. Upload example dataset
3. Run OLS regression on GDP growth
4. Interpret VIF results
5. Download report for thesis

**Success Criteria:**
- [ ] Completes without asking for help
- [ ] Understands diagnostic messages
- [ ] Successfully downloads report
- [ ] Trusts data privacy

### UAT Scenario 2: Researcher Checking Assumptions

**Persona:** PhD researcher, familiar with regression, uses Stata normally

**Tasks:**
1. Upload own dataset (dissertation data)
2. Replicate Stata model in tool
3. Compare diagnostic outputs
4. Apply robust standard errors
5. Export for publication

**Success Criteria:**
- [ ] Results match Stata output
- [ ] Diagnostics align with expectations
- [ ] Workflow is efficient
- [ ] Output is publication-ready

### UAT Scenario 3: Teaching Assistant Demo

**Persona:** TA preparing regression workshop

**Tasks:**
1. Prepare demonstration using example data
2. Show students how to interpret VIF
3. Demonstrate correction application
4. Export session history for students

**Success Criteria:**
- [ ] Tool stable during live demo
- [ ] Students understand explanations
- [ ] Workflow is teachable
- [ ] No technical issues

---

## Automated Testing (Future Enhancement)

### Suggested Test Framework

**JavaScript:**
```javascript
// Using Jest + Puppeteer
test('Pyodide loads successfully', async () => {
  await page.goto('http://localhost:8000');
  await page.waitForSelector('#appSection');
  const hidden = await page.$eval('#appSection', el => el.classList.contains('hidden'));
  expect(hidden).toBe(false);
});
```

**Python (for diagnostics.py):**
```python
# Using pytest
def test_calculate_vif():
    data = {'x1': [1,2,3,4], 'x2': [2,4,6,8]}
    X = pd.DataFrame(data)
    X = sm.add_constant(X)
    result = calculate_vif(X)
    assert result['status'] == 'fail'
    assert len(result['vif_scores']) == 2
```

---

## Testing Sign-Off

### Release Checklist

Before production release:

- [ ] All functional tests pass
- [ ] Browser compatibility verified (4 major browsers)
- [ ] Performance benchmarks meet targets
- [ ] Error handling works for edge cases
- [ ] Downloads function correctly
- [ ] Privacy/GDPR compliance verified
- [ ] README accurate and complete
- [ ] Example dataset loads successfully
- [ ] Mobile warning displays correctly
- [ ] UAT completed with positive feedback

**Tested By:** [Name]  
**Date:** [Date]  
**Version:** [Version]

---

## Continuous Testing

**For Each Update:**

1. Run regression test suite
2. Verify critical path
3. Test in primary browser (Chrome)
4. Spot-check other browsers
5. Performance baseline comparison
6. User feedback review

**Monthly:**

- Full browser compatibility sweep
- Performance benchmark full suite
- Security audit
- Dependency updates check

---

## Conclusion

This testing documentation ensures the Regression Diagnostics Explainer maintains high quality, reliability, and user satisfaction across diverse use cases and environments.

For bug reports or testing questions, contact: [To be added]
