"""
Regression Diagnostics Module for Pyodide Execution
Performs comprehensive diagnostic tests on regression models
"""

import pandas as pd
import numpy as np
import statsmodels.api as sm
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.stats.diagnostic import het_breuschpagan, het_white
from scipy import stats
from statsmodels.graphics.gofplots import ProbPlot
import json
import base64
import io
import warnings
warnings.filterwarnings('ignore')

def prepare_data(data_dict, dependent_var, independent_vars):
    """
    Prepare data for regression analysis
    
    Args:
        data_dict: Dictionary representation of DataFrame
        dependent_var: Name of dependent variable
        independent_vars: List of independent variable names
    
    Returns:
        X, y, df: Prepared data
    """
    df = pd.DataFrame(data_dict)
    
    # Drop rows with missing values in selected variables
    analysis_vars = [dependent_var] + independent_vars
    df_clean = df[analysis_vars].dropna()
    
    y = df_clean[dependent_var]
    X = df_clean[independent_vars]
    X = sm.add_constant(X)
    
    return X, y, df_clean

def calculate_vif(X):
    """
    Calculate Variance Inflation Factors for multicollinearity detection
    
    Returns:
        Dictionary with VIF scores and interpretation
    """
    vif_data = []
    
    # Exclude constant term
    X_no_const = X.drop('const', axis=1, errors='ignore')
    
    for i, col in enumerate(X_no_const.columns):
        vif = variance_inflation_factor(X_no_const.values, i)
        vif_data.append({
            'variable': col,
            'vif': round(vif, 2)
        })
    
    # Interpretation
    high_vif = [item for item in vif_data if item['vif'] > 10]
    moderate_vif = [item for item in vif_data if 5 <= item['vif'] <= 10]
    
    if high_vif:
        status = 'fail'
        message = f"Severe multicollinearity detected. Variables {', '.join([v['variable'] for v in high_vif])} have VIF > 10."
        impact = "This inflates standard errors, making coefficients unreliable and significance tests invalid."
        recommendation = "Drop one of the highly correlated variables, combine them into a composite index, or use ridge/lasso regression."
    elif moderate_vif:
        status = 'warning'
        message = f"Moderate multicollinearity detected. Variables {', '.join([v['variable'] for v in moderate_vif])} have VIF between 5-10."
        impact = "Standard errors may be inflated, reducing statistical power."
        recommendation = "Consider dropping one variable or creating interaction terms if theoretically justified."
    else:
        status = 'pass'
        message = "All VIF scores are below 5. No multicollinearity concerns."
        impact = "Standard errors are reliable."
        recommendation = "No action needed."
    
    return {
        'status': status,
        'vif_scores': vif_data,
        'message': message,
        'impact': impact,
        'recommendation': recommendation
    }

def test_heteroskedasticity(model, X, y):
    """
    Test for heteroskedasticity using Breusch-Pagan and White tests
    
    Returns:
        Dictionary with test results and interpretation
    """
    try:
        # Breusch-Pagan test
        bp_test = het_breuschpagan(model.resid, model.model.exog)
        bp_statistic, bp_pvalue = bp_test[0], bp_test[1]
        
        # White test
        white_test = het_white(model.resid, model.model.exog)
        white_statistic, white_pvalue = white_test[0], white_test[1]
        
        # Interpretation
        if bp_pvalue < 0.05 or white_pvalue < 0.05:
            status = 'fail'
            message = f"Heteroskedasticity detected (BP p-value: {bp_pvalue:.4f}, White p-value: {white_pvalue:.4f})."
            impact = "Standard errors are biased, making confidence intervals and hypothesis tests unreliable."
            recommendation = "Use robust standard errors (HC1 or HC3) or apply transformations (log, sqrt) to stabilize variance."
        else:
            status = 'pass'
            message = f"No heteroskedasticity detected (BP p-value: {bp_pvalue:.4f}, White p-value: {white_pvalue:.4f})."
            impact = "Standard errors are reliable."
            recommendation = "No action needed."
        
        return {
            'status': status,
            'bp_statistic': round(bp_statistic, 4),
            'bp_pvalue': round(bp_pvalue, 4),
            'white_statistic': round(white_statistic, 4),
            'white_pvalue': round(white_pvalue, 4),
            'message': message,
            'impact': impact,
            'recommendation': recommendation
        }
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error performing heteroskedasticity tests: {str(e)}",
            'impact': 'Cannot assess heteroskedasticity.',
            'recommendation': 'Check data quality and model specification.'
        }

def test_normality(model):
    """
    Test normality of residuals using Shapiro-Wilk test
    
    Returns:
        Dictionary with test results and interpretation
    """
    try:
        residuals = model.resid
        
        # Shapiro-Wilk test (limited to 5000 observations)
        if len(residuals) <= 5000:
            shapiro_stat, shapiro_pvalue = stats.shapiro(residuals)
        else:
            # Use sample for large datasets
            sample_resid = np.random.choice(residuals, 5000, replace=False)
            shapiro_stat, shapiro_pvalue = stats.shapiro(sample_resid)
        
        # Jarque-Bera test
        jb_stat, jb_pvalue = stats.jarque_bera(residuals)
        
        # Interpretation
        if shapiro_pvalue < 0.05 or jb_pvalue < 0.05:
            status = 'warning'
            message = f"Residuals deviate from normality (Shapiro-Wilk p-value: {shapiro_pvalue:.4f})."
            impact = "With large samples, OLS is robust to normality violations. For small samples, inference may be affected."
            recommendation = "Examine Q-Q plot. Consider transformations if severe skewness detected. For small samples, use bootstrapped standard errors."
        else:
            status = 'pass'
            message = f"Residuals appear normally distributed (Shapiro-Wilk p-value: {shapiro_pvalue:.4f})."
            impact = "Hypothesis tests are reliable."
            recommendation = "No action needed."
        
        return {
            'status': status,
            'shapiro_statistic': round(shapiro_stat, 4),
            'shapiro_pvalue': round(shapiro_pvalue, 4),
            'jb_statistic': round(jb_stat, 4),
            'jb_pvalue': round(jb_pvalue, 4),
            'message': message,
            'impact': impact,
            'recommendation': recommendation
        }
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error performing normality tests: {str(e)}",
            'impact': 'Cannot assess normality.',
            'recommendation': 'Check data quality.'
        }

def detect_influential_observations(model, threshold=1.0):
    """
    Detect influential observations using Cook's distance
    
    Returns:
        Dictionary with influential points and interpretation
    """
    try:
        influence = model.get_influence()
        cooks_d = influence.cooks_distance[0]
        
        # Find influential observations
        influential_idx = np.where(cooks_d > threshold)[0]
        
        if len(influential_idx) > 0:
            status = 'warning'
            message = f"{len(influential_idx)} influential observations detected (Cook's distance > {threshold})."
            impact = "These observations have disproportionate influence on regression coefficients."
            recommendation = f"Examine observations at indices: {influential_idx[:10].tolist()}{'...' if len(influential_idx) > 10 else ''}. Verify data accuracy or consider robust regression methods."
        else:
            status = 'pass'
            message = f"No highly influential observations detected (all Cook's distance < {threshold})."
            impact = "Regression estimates are not driven by outliers."
            recommendation = "No action needed."
        
        return {
            'status': status,
            'n_influential': len(influential_idx),
            'influential_indices': influential_idx[:20].tolist(),  # Return max 20
            'max_cooks_d': round(float(np.max(cooks_d)), 4),
            'message': message,
            'impact': impact,
            'recommendation': recommendation
        }
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error detecting influential observations: {str(e)}",
            'impact': 'Cannot assess influential points.',
            'recommendation': 'Check model specification.'
        }

def test_autocorrelation(model):
    """
    Test for autocorrelation using Durbin-Watson statistic
    
    Returns:
        Dictionary with test results and interpretation
    """
    try:
        from statsmodels.stats.stattools import durbin_watson
        dw_stat = durbin_watson(model.resid)
        
        # Interpretation (rough guidelines)
        if 1.5 <= dw_stat <= 2.5:
            status = 'pass'
            message = f"No autocorrelation detected (Durbin-Watson: {dw_stat:.4f})."
            impact = "Standard errors are reliable."
            recommendation = "No action needed."
        elif dw_stat < 1.5:
            status = 'warning'
            message = f"Positive autocorrelation detected (Durbin-Watson: {dw_stat:.4f})."
            impact = "Standard errors are underestimated, leading to inflated t-statistics."
            recommendation = "Use Newey-West robust standard errors or add lagged dependent variable if theoretically justified."
        else:
            status = 'warning'
            message = f"Negative autocorrelation detected (Durbin-Watson: {dw_stat:.4f})."
            impact = "Standard errors may be overestimated."
            recommendation = "Check for model misspecification or use robust standard errors."
        
        return {
            'status': status,
            'dw_statistic': round(dw_stat, 4),
            'message': message,
            'impact': impact,
            'recommendation': recommendation
        }
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error testing autocorrelation: {str(e)}",
            'impact': 'Cannot assess autocorrelation.',
            'recommendation': 'Ensure data is time-ordered if time series.'
        }

def check_linearity(model, X, y):
    """
    Check linearity assumption through residual patterns
    
    Returns:
        Dictionary with linearity assessment
    """
    try:
        fitted_values = model.fittedvalues
        residuals = model.resid
        
        # Calculate correlation between residuals and fitted values
        # Should be close to zero
        corr = np.corrcoef(fitted_values, residuals)[0, 1]
        
        if abs(corr) > 0.1:
            status = 'warning'
            message = f"Potential non-linearity detected (correlation between fitted values and residuals: {corr:.4f})."
            impact = "Model may not capture the true relationship between variables."
            recommendation = "Examine residual plots. Consider polynomial terms, interactions, or transformations (log, sqrt)."
        else:
            status = 'pass'
            message = f"Linearity assumption appears satisfied (correlation: {corr:.4f})."
            impact = "Model specification is appropriate."
            recommendation = "No action needed."
        
        return {
            'status': status,
            'correlation': round(corr, 4),
            'message': message,
            'impact': impact,
            'recommendation': recommendation
        }
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error checking linearity: {str(e)}",
            'impact': 'Cannot assess linearity.',
            'recommendation': 'Check model specification.'
        }

def generate_plot_base64(fig):
    """
    Convert matplotlib figure to base64 string for HTML embedding
    """
    buf = io.BytesIO()
    fig.savefig(buf, format='png', dpi=100, bbox_inches='tight')
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    buf.close()
    return f"data:image/png;base64,{img_base64}"

def create_diagnostic_plots(model, X, y):
    """
    Create diagnostic plots and return as base64 strings
    
    Returns:
        Dictionary of plot types to base64 strings
    """
    import matplotlib
    matplotlib.use('Agg')  # Non-interactive backend
    import matplotlib.pyplot as plt
    
    plots = {}
    
    try:
        # 1. Residuals vs Fitted
        fig, ax = plt.subplots(figsize=(8, 6))
        ax.scatter(model.fittedvalues, model.resid, alpha=0.5)
        ax.axhline(y=0, color='r', linestyle='--')
        ax.set_xlabel('Fitted Values')
        ax.set_ylabel('Residuals')
        ax.set_title('Residuals vs Fitted Values')
        ax.grid(True, alpha=0.3)
        plots['residuals_fitted'] = generate_plot_base64(fig)
        plt.close(fig)
        
        # 2. Q-Q Plot
        fig, ax = plt.subplots(figsize=(8, 6))
        pp = ProbPlot(model.resid, fit=True)
        pp.qqplot(line='45', ax=ax)
        ax.set_title('Normal Q-Q Plot')
        ax.grid(True, alpha=0.3)
        plots['qq_plot'] = generate_plot_base64(fig)
        plt.close(fig)
        
        # 3. Scale-Location Plot (sqrt of standardized residuals vs fitted)
        fig, ax = plt.subplots(figsize=(8, 6))
        standardized_resid = model.resid / np.std(model.resid)
        ax.scatter(model.fittedvalues, np.sqrt(np.abs(standardized_resid)), alpha=0.5)
        ax.set_xlabel('Fitted Values')
        ax.set_ylabel('√|Standardized Residuals|')
        ax.set_title('Scale-Location Plot')
        ax.grid(True, alpha=0.3)
        plots['scale_location'] = generate_plot_base64(fig)
        plt.close(fig)
        
        # 4. Cook's Distance
        fig, ax = plt.subplots(figsize=(8, 6))
        influence = model.get_influence()
        cooks_d = influence.cooks_distance[0]
        ax.stem(range(len(cooks_d)), cooks_d, markerfmt=',')
        ax.set_xlabel('Observation Index')
        ax.set_ylabel("Cook's Distance")
        ax.set_title("Cook's Distance Plot")
        ax.axhline(y=1.0, color='r', linestyle='--', label='Threshold = 1.0')
        ax.legend()
        ax.grid(True, alpha=0.3)
        plots['cooks_distance'] = generate_plot_base64(fig)
        plt.close(fig)
        
        # 5. VIF Bar Chart
        X_no_const = X.drop('const', axis=1, errors='ignore')
        vif_scores = [variance_inflation_factor(X_no_const.values, i) for i in range(len(X_no_const.columns))]
        
        fig, ax = plt.subplots(figsize=(10, 6))
        colors = ['red' if v > 10 else 'orange' if v > 5 else 'green' for v in vif_scores]
        ax.barh(X_no_const.columns, vif_scores, color=colors)
        ax.axvline(x=5, color='orange', linestyle='--', alpha=0.7, label='VIF = 5')
        ax.axvline(x=10, color='red', linestyle='--', alpha=0.7, label='VIF = 10')
        ax.set_xlabel('Variance Inflation Factor')
        ax.set_title('Multicollinearity Diagnostic (VIF)')
        ax.legend()
        ax.grid(True, alpha=0.3, axis='x')
        plots['vif_chart'] = generate_plot_base64(fig)
        plt.close(fig)
        
    except Exception as e:
        print(f"Error generating plots: {str(e)}")
    
    return plots

def run_full_diagnostics(data_dict, dependent_var, independent_vars, model_type='ols'):
    """
    Run complete diagnostic suite on regression model
    
    Args:
        data_dict: Dictionary representation of DataFrame
        dependent_var: Name of dependent variable
        independent_vars: List of independent variable names
        model_type: Type of regression ('ols', 'logit')
    
    Returns:
        Dictionary with all diagnostic results
    """
    try:
        # Prepare data
        X, y, df_clean = prepare_data(data_dict, dependent_var, independent_vars)
        
        # Fit model
        if model_type == 'ols':
            model = sm.OLS(y, X).fit()
        elif model_type == 'logit':
            model = sm.Logit(y, X).fit(disp=0)
        else:
            raise ValueError(f"Unsupported model type: {model_type}")
        
        # Run diagnostics
        results = {
            'model_summary': {
                'n_obs': int(model.nobs),
                'r_squared': round(model.rsquared, 4) if hasattr(model, 'rsquared') else None,
                'adj_r_squared': round(model.rsquared_adj, 4) if hasattr(model, 'rsquared_adj') else None,
                'f_statistic': round(model.fvalue, 4) if hasattr(model, 'fvalue') else None,
                'f_pvalue': round(model.f_pvalue, 6) if hasattr(model, 'f_pvalue') else None,
                'aic': round(model.aic, 2),
                'bic': round(model.bic, 2)
            },
            'coefficients': [],
            'diagnostics': {},
            'plots': {}
        }
        
        # Extract coefficients
        for var, coef, std_err, t_stat, pval in zip(
            model.params.index, 
            model.params.values,
            model.bse.values,
            model.tvalues.values,
            model.pvalues.values
        ):
            results['coefficients'].append({
                'variable': var,
                'coefficient': round(coef, 4),
                'std_error': round(std_err, 4),
                't_statistic': round(t_stat, 4),
                'p_value': round(pval, 6),
                'significant': pval < 0.05
            })
        
        # Run diagnostic tests
        results['diagnostics']['vif'] = calculate_vif(X)
        results['diagnostics']['heteroskedasticity'] = test_heteroskedasticity(model, X, y)
        results['diagnostics']['normality'] = test_normality(model)
        results['diagnostics']['influential_obs'] = detect_influential_observations(model)
        results['diagnostics']['autocorrelation'] = test_autocorrelation(model)
        results['diagnostics']['linearity'] = check_linearity(model, X, y)
        
        # Generate plots
        results['plots'] = create_diagnostic_plots(model, X, y)
        
        return {
            'status': 'success',
            'results': results
        }
        
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error running diagnostics: {str(e)}"
        }

def apply_robust_standard_errors(data_dict, dependent_var, independent_vars, se_type='HC3'):
    """
    Re-run regression with robust standard errors
    
    Args:
        se_type: Type of robust SE ('HC1', 'HC3')
    
    Returns:
        Updated results with robust SE
    """
    try:
        X, y, df_clean = prepare_data(data_dict, dependent_var, independent_vars)
        model = sm.OLS(y, X).fit(cov_type=se_type)
        
        coefficients = []
        for var, coef, std_err, t_stat, pval in zip(
            model.params.index, 
            model.params.values,
            model.bse.values,
            model.tvalues.values,
            model.pvalues.values
        ):
            coefficients.append({
                'variable': var,
                'coefficient': round(coef, 4),
                'std_error': round(std_err, 4),
                't_statistic': round(t_stat, 4),
                'p_value': round(pval, 6),
                'significant': pval < 0.05
            })
        
        return {
            'status': 'success',
            'coefficients': coefficients,
            'se_type': se_type
        }
    except Exception as e:
        return {
            'status': 'error',
            'message': f"Error applying robust SE: {str(e)}"
        }
