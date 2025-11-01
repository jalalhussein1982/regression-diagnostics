# Regression Diagnostics Explainer

A browser-based statistical tool for running comprehensive regression diagnostics entirely on your local device. Designed for political science and social science graduate students, this tool provides plain-language explanations of diagnostic tests and actionable recommendations.

## Table of Contents

- [Overview](#overview)
- [System Requirements](#system-requirements)
- [Getting Started](#getting-started)
- [How to Use](#how-to-use)
- [Dataset Limits](#dataset-limits)
- [Performance Notes](#performance-notes)
- [Privacy & Data Security](#privacy--data-security)
- [Diagnostic Tests Explained](#diagnostic-tests-explained)
- [Troubleshooting](#troubleshooting)
- [Supported File Formats](#supported-file-formats)
- [Citation](#citation)
- [Version & Updates](#version--updates)
- [License](#license)

---

## Overview

The **Regression Diagnostics Explainer** is a web-based tool that runs Python and statistical libraries entirely in your browser using WebAssembly (Pyodide). It allows you to:

- Upload datasets (CSV/Excel)
- Specify regression models (OLS, Logistic)
- Run comprehensive diagnostic tests
- Receive plain-language feedback on violations
- Apply automated corrections
- Download reports and tables

**Key Features:**
- ✅ **100% Client-Side Processing**: All computation happens on your device
- ✅ **Privacy-First**: Your data never leaves your computer
- ✅ **No Installation Required**: Works directly in your browser
- ✅ **Educational Explanations**: Plain-language feedback for each diagnostic
- ✅ **P-Hacking Detection**: Tracks specification searches
- ✅ **GDPR Compliant**: No data storage or transmission

**Who Is This For?**
- MA/PhD students conducting quantitative research
- Researchers learning regression diagnostics
- Anyone needing quick diagnostic checks without coding

---

## System Requirements

### Browser Requirements
- **Modern Browser**: Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+
- **WebAssembly Support**: Required (enabled by default in modern browsers)
- **JavaScript**: Must be enabled

### Hardware Requirements
- **RAM**: Minimum 4GB recommended
- **Device**: Desktop or laptop computer recommended
  - Mobile devices may work but functionality is not guaranteed
- **Internet Connection**: Required for initial load only
  - After loading, works offline for the session

### Storage
- No persistent storage used
- Session data cleared when you close the tool

---

## Getting Started

### Accessing the Tool

1. **Open the Tool**
   - Navigate to the tool URL in your browser
   - Bookmark the page for easy access

2. **First Load (10-30 seconds)**
   - On first visit, the tool downloads Python runtime and libraries
   - Progress bar shows loading status with percentage
   - Stage indicators show: "Downloading runtime → Loading libraries → Ready"
   - Estimated time: ~20 seconds on good connection

3. **Mobile Warning**
   - If accessing from mobile device, you'll see a warning banner
   - Tool is optimized for desktop/laptop use
   - You can proceed on mobile at your own risk

### Initial Setup

**No setup required!** Once the Python environment loads, you're ready to start.

---

## How to Use

### Step 1: Upload Your Dataset

**Methods:**
- **Drag & Drop**: Drag your CSV or Excel file into the upload zone
- **Browse**: Click "Browse Files" to select from your computer

**What Happens:**
- File is read locally in your browser
- Data is parsed with Python pandas
- Tool checks if dataset exceeds size limit (50,000 rows)
- Variable names are extracted for model specification

**File Information Displayed:**
- File name
- Number of rows and columns

### Step 2: Specify Your Model

**Model Type Selection:**
- **OLS (Linear Regression)**: For continuous dependent variables
- **Logistic Regression**: For binary dependent variables

**Variable Selection:**
1. **Dependent Variable (Y)**: Select one variable from dropdown
2. **Independent Variables (X)**: Select one or more variables
   - Hold **Ctrl** (Windows) or **Cmd** (Mac) to select multiple
   - Cannot include dependent variable in independent variables

**Example:**
```
Dependent: gdp_growth
Independent: trade_openness, fdi_inflow, political_stability
Model Type: OLS
```

### Step 3: Run Diagnostics

Click **"Run Diagnostics"** button.

**Processing:**
- Progress indicator shows current stage
- Stages: "Preparing data → Running VIF tests → Testing heteroskedasticity → Generating plots"
- Processing time: 5-30 seconds depending on dataset size

### Step 4: Review Results

**Model Summary:**
- Number of observations
- R² and Adjusted R² (for OLS)
- F-statistic and p-value
- AIC and BIC

**Coefficients Table:**
- Variable names
- Coefficients with standard errors
- t-statistics and p-values
- Significance indicators (*** for p < 0.05)

**Diagnostic Tests:**
Each test shows:
- ✓ **Pass** (green): No issues detected
- ⚠ **Warning** (yellow): Potential concerns
- ✗ **Fail** (red): Violations detected

**For each diagnostic:**
1. **Status**: Pass/Warning/Fail
2. **Plain Explanation**: What the test found
3. **Impact**: How this affects your results
4. **Recommendation**: What to do about it

**Diagnostic Plots:**
- Residuals vs Fitted Values
- Normal Q-Q Plot
- Scale-Location Plot
- Cook's Distance
- VIF Bar Chart

### Step 5: Apply Corrections (If Needed)

**Suggested Corrections Panel:**
- Lists applicable corrections based on diagnostic failures
- One-click application for:
  - Robust standard errors (HC3)
  - Variable transformations (future feature)

**Example:**
If heteroskedasticity detected:
- Click "Apply Correction" for robust standard errors
- Coefficients table updates with robust standard errors

### Step 6: Download Results

**Available Downloads:**
- **Regression Table**: CSV format (for Word/Excel)
- **Full Report**: HTML with all diagnostics and plots
- **Session History**: JSON file of all models run

**Actions:**
- **Download CSV**: Exports coefficients table
- **Copy to Clipboard**: Copies table for pasting
- **Download Full Report**: Complete HTML report
- **Export Session History**: Logs all models run

### Step 7: Close Session

Click **"Close Session"** button (top-right) when finished.

**What Happens:**
- Confirmation dialog appears
- All data is deleted from browser
- Session history is cleared
- Window closes or redirects to "Session Closed" page

---

## Dataset Limits

### Maximum Size
- **Hard Limit**: 50,000 rows
- Tool automatically checks on upload
- If exceeded, you'll see error message

**What to Do If Dataset Too Large:**
1. Subset your data externally (Excel, R, Python)
2. Random sample if appropriate for analysis
3. Split into multiple analyses if necessary

### Recommended Size
- **Optimal**: Under 10,000 rows for fastest processing
- **Acceptable**: 10,000-30,000 rows
- **Slow**: 30,000-50,000 rows (may take 1-2 minutes)

### File Size Limits
- Depends on browser and device RAM
- Generally up to 100MB files supported
- Larger files may cause browser slowdown

---

## Performance Notes

### Expected Processing Times

| Dataset Size | Initial Load | Diagnostics |
|-------------|-------------|-------------|
| < 1,000 rows | 20-30 sec | 5-10 sec |
| 1,000-10,000 | 20-30 sec | 10-20 sec |
| 10,000-50,000 | 20-30 sec | 30-120 sec |

### Weak Hardware Considerations

**What Happens:**
- Progress bars move more slowly
- Computation takes longer
- Browser may appear to freeze (this is normal)

**Tips:**
- Close other browser tabs
- Close other applications
- Be patient with progress bars
- Avoid clicking during computation

**Minimum Specs:**
- 4GB RAM
- Dual-core processor
- Modern browser (last 2 years)

### Mobile Devices

**Performance:**
- Significantly slower than desktop
- May crash on large datasets
- Touch interface may be awkward

**Recommendation:**
- Use desktop/laptop for best experience
- If using mobile, try smallest datasets first

---

## Privacy & Data Security

### GDPR Compliance

**Your Privacy Guaranteed:**
- ✅ All processing happens locally on your device
- ✅ No data transmitted to any server
- ✅ No cookies except essential session storage
- ✅ No analytics or tracking
- ✅ No data retention after session close

### How It Works

**Client-Side Architecture:**
1. Python runtime loads in your browser (WebAssembly)
2. You upload data → stored in browser memory only
3. Python processes data → all computation local
4. Results displayed → no server communication
5. Close session → all data permanently deleted

**What Gets Stored Temporarily:**
- Session history (localStorage) - for p-hacking detection
- Model specifications (sessionStorage) - for session only
- Uploaded data (browser memory) - cleared on close

**What Gets Deleted:**
- Everything when you close session
- Everything when you close browser
- No persistent storage whatsoever

### Security Best Practices

**For Sensitive Data:**
1. Use this tool for peace of mind - nothing leaves your device
2. Close session when finished
3. Clear browser data if on shared computer
4. Use private/incognito mode if desired

---

## Diagnostic Tests Explained

### 1. Multicollinearity (VIF)

**What It Tests:**
Variance Inflation Factor measures correlation between independent variables.

**Interpretation:**
- **VIF < 5**: No concern
- **VIF 5-10**: Moderate multicollinearity
- **VIF > 10**: Severe multicollinearity

**Why It Matters:**
High VIF inflates standard errors, making coefficients unreliable.

**Example:**
If "GDP" and "Trade Openness" both have VIF > 10, they're measuring similar things.

**Solutions:**
- Drop one correlated variable
- Create composite index
- Use ridge/lasso regression

**Reference:**
Belsley, D. A., Kuh, E., & Welsch, R. E. (1980). *Regression Diagnostics*. Wiley.

### 2. Heteroskedasticity

**What It Tests:**
Breusch-Pagan and White tests check if error variance is constant.

**Interpretation:**
- **p-value > 0.05**: Homoskedastic (good)
- **p-value < 0.05**: Heteroskedastic (violation)

**Why It Matters:**
Non-constant variance biases standard errors, invalidating hypothesis tests.

**Solutions:**
- Use robust standard errors (HC1, HC3)
- Log or square-root transform variables
- Weighted least squares

**Reference:**
White, H. (1980). A Heteroskedasticity-Consistent Covariance Matrix Estimator. *Econometrica*, 48(4), 817-838.

### 3. Normality of Residuals

**What It Tests:**
Shapiro-Wilk and Jarque-Bera tests check if residuals are normally distributed.

**Interpretation:**
- **p-value > 0.05**: Normal distribution
- **p-value < 0.05**: Non-normal distribution

**Why It Matters:**
With large samples (n > 30), OLS is robust to normality violations. For small samples, affects hypothesis tests.

**Solutions:**
- Check Q-Q plot for severity
- Transform dependent variable (log, Box-Cox)
- Use bootstrap standard errors for small samples

**Reference:**
Shapiro, S. S., & Wilk, M. B. (1965). An Analysis of Variance Test for Normality. *Biometrika*, 52(3/4), 591-611.

### 4. Influential Observations

**What It Tests:**
Cook's distance identifies observations with high leverage on regression line.

**Interpretation:**
- **Cook's D < 1**: No concern
- **Cook's D > 1**: Influential observation

**Why It Matters:**
Single observations can disproportionately affect coefficients.

**Solutions:**
- Verify data accuracy
- Run model with/without influential points
- Use robust regression methods

**Reference:**
Cook, R. D. (1977). Detection of Influential Observation in Linear Regression. *Technometrics*, 19(1), 15-18.

### 5. Autocorrelation

**What It Tests:**
Durbin-Watson tests for correlation between residuals (time series data).

**Interpretation:**
- **DW ≈ 2**: No autocorrelation
- **DW < 1.5**: Positive autocorrelation
- **DW > 2.5**: Negative autocorrelation

**Why It Matters:**
Autocorrelation underestimates standard errors, inflating t-statistics.

**Solutions:**
- Use Newey-West robust standard errors
- Add lagged dependent variable (if theoretically justified)
- Check for omitted variables

**Reference:**
Durbin, J., & Watson, G. S. (1950). Testing for Serial Correlation in Least Squares Regression. *Biometrika*, 37(3/4), 409-428.

### 6. Linearity Assumption

**What It Tests:**
Examines if relationship between X and Y is truly linear.

**Interpretation:**
- **Low correlation**: Linear assumption satisfied
- **High correlation**: Potential non-linearity

**Why It Matters:**
Non-linear relationships misspecified as linear produce biased estimates.

**Solutions:**
- Add polynomial terms (X², X³)
- Add interaction terms (X₁ × X₂)
- Transform variables (log, sqrt)
- Consider non-linear models

**Reference:**
Ramsey, J. B. (1969). Tests for Specification Errors in Classical Linear Least-Squares Regression Analysis. *Journal of the Royal Statistical Society*, Series B, 31(2), 350-371.

---

## Troubleshooting

### Page Not Loading

**Problem:** Tool won't load or progress bar stuck at 0%

**Solutions:**
1. Check internet connection
2. Refresh page (Ctrl+R or Cmd+R)
3. Try different browser
4. Clear browser cache
5. Disable browser extensions temporarily

### Browser Freeze During Computation

**Problem:** Page becomes unresponsive

**Causes:**
- Dataset too large (over 30,000 rows)
- Insufficient device RAM
- Browser running many tabs

**Solutions:**
1. Wait patiently - computation may still be running
2. Close other tabs and applications
3. Reload and try with smaller dataset
4. Use more powerful device

### Error During File Upload

**Problem:** "Error processing file" message

**Causes:**
- File format not supported
- File corrupted
- Missing values in critical columns
- Non-numeric data in numeric columns

**Solutions:**
1. Check file format (must be CSV or Excel)
2. Open file in Excel/LibreOffice to verify
3. Remove or fix missing values
4. Ensure numeric columns contain only numbers
5. Try exporting as CSV from Excel

### Diagnostics Fail to Run

**Problem:** "Error running diagnostics" message

**Common Issues:**
- Dependent variable selected as independent
- All variables are constant
- Perfect multicollinearity (one variable is linear combination of others)
- Too few observations relative to variables

**Solutions:**
1. Check variable selection - dependent must be different from independent
2. Verify variables have variation in data
3. Remove perfectly correlated variables
4. Ensure n > k (observations > variables)

### Plots Not Displaying

**Problem:** Diagnostic plots are blank

**Causes:**
- Browser doesn't support image embedding
- Matplotlib rendering error

**Solutions:**
1. Try different browser
2. Reload page and run again
3. Check browser console for errors (F12)

### "Dataset Too Large" Warning

**Problem:** Can't upload file over 50,000 rows

**Solutions:**
1. **Random Sample**: Take random subset in Excel/R/Python
2. **Stratified Sample**: Sample within groups if appropriate
3. **Time Period**: Analyze specific time periods separately
4. **External Tools**: Use R/Python/Stata for full dataset

### Session Won't Close

**Problem:** Close session button doesn't work

**Solutions:**
1. Manually close browser tab
2. Clear browser data manually (browser settings)
3. Restart browser

---

## Supported File Formats

### CSV (Comma-Separated Values)

**Format:**
```
variable1,variable2,variable3
10.5,20.3,30.1
11.2,21.5,29.8
```

**Requirements:**
- First row must contain variable names
- Comma-separated values
- UTF-8 encoding preferred
- Decimal point (not comma) for numbers

### Excel (.xlsx, .xls)

**Format:**
- Standard Excel spreadsheet
- First row must contain variable names
- Data starts from row 2

**Requirements:**
- Only first sheet is read
- Remove formatting that might interfere
- No merged cells in data range
- Column headers must be unique

### Data Requirements

**Variable Names:**
- No spaces (use underscores: `gdp_growth` not `gdp growth`)
- Alphanumeric characters only
- Must start with letter
- Case-sensitive

**Data Values:**
- Numeric variables: numbers only (1234.56)
- Missing values: leave blank or use NA
- No special characters in numbers
- Boolean: 0/1 or True/False

---

## Citation

If you use this tool in your research, please cite:

**APA Format:**
```
[Your Name]. (2024). Regression Diagnostics Explainer (Version 1.0) [Computer software]. 
Available from [URL]
```

**BibTeX:**
```bibtex
@software{regression_diagnostics_2024,
  author = {[Your Name]},
  title = {Regression Diagnostics Explainer},
  year = {2024},
  version = {1.0},
  url = {[URL]}
}
```

---

## Contact/Support

**For Technical Issues:**
- [Contact information to be added]

**For Feature Requests:**
- [Contact information to be added]

**Documentation:**
- This README
- In-tool explanations for each diagnostic

---

## Version & Updates

**Current Version:** 1.0.0

**Release Date:** [To be added]

**Last Updated:** [To be added]

### Changelog

#### Version 1.0.0 (Initial Release)
- Client-side regression diagnostics
- OLS and Logistic regression support
- Six diagnostic tests with explanations
- Robust standard errors correction
- P-hacking detection
- Export functionality
- GDPR-compliant privacy architecture

### Roadmap

**Planned Features:**
- Panel data models (Fixed/Random Effects)
- More correction options (transformations)
- Model comparison tools
- Additional plot types
- LaTeX export for tables

**Updates:**
- Check [URL] for latest version
- Tool notifies when updates available

---

## License

[To be specified - suggested: MIT or GPL-3.0]

**Open Source Components:**
- Pyodide: Mozilla Public License 2.0
- pandas: BSD 3-Clause License
- statsmodels: BSD 3-Clause License
- NumPy: BSD 3-Clause License
- SciPy: BSD 3-Clause License
- matplotlib: PSF-based License

---

## Acknowledgments

**Built With:**
- **Pyodide**: Python in the browser (WebAssembly)
- **pandas**: Data manipulation
- **statsmodels**: Statistical models and tests
- **scipy**: Scientific computing
- **matplotlib**: Data visualization

**Inspired By:**
- Academic frustration with opaque statistical software
- Need for accessible diagnostic tools
- Open-source educational resources

---

## FAQ

**Q: Is my data really private?**  
A: Yes, 100%. All processing happens in your browser using WebAssembly. Your data never touches a server.

**Q: Do I need to install Python?**  
A: No. Python runs in your browser via Pyodide (WebAssembly). No installation required.

**Q: Why does initial load take 20-30 seconds?**  
A: First visit downloads Python runtime and libraries (~10-20MB). Subsequent visits in same session are instant.

**Q: Can I use this for my dissertation?**  
A: Yes. This tool provides the same diagnostics as Stata, R, or Python. Cite it in your methodology.

**Q: What if I need more advanced features?**  
A: For panel data, instrumental variables, or other advanced methods, use R, Python (statsmodels), or Stata.

**Q: Is this tool peer-reviewed?**  
A: The statistical methods are standard and well-established. The tool itself is educational software.

**Q: Can I use this on an iPad/tablet?**  
A: It may work but is not optimized for tablets. Desktop/laptop recommended for best experience.

**Q: Why does my browser warn about JavaScript?**  
A: The tool requires JavaScript to run Python in your browser. This is safe and standard.

---

**Thank you for using the Regression Diagnostics Explainer!**

For updates and more resources, visit [URL to be added].
