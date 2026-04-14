import React, { useRef } from 'react';
import { WebView } from 'react-native-webview';
import { View, Alert } from 'react-native';

const PayUWebView = ({ route, navigation }) => {
  const { actionUrl, formFields } = route.params;
  const webViewRef = useRef(null);

  const htmlContent = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .loading { text-align: center; color: #666; }
        </style>
      </head>
      <body>
        <div class="loading">Processing payment...</div>
        <form id="payuForm" method="POST" action="${actionUrl}">
          ${Object.keys(formFields).map(key =>
            `<input type="hidden" name="${key}" value="${formFields[key]}" />`
          ).join('')}
        </form>
        <script>
          console.log('PayU Form Data:', ${JSON.stringify(formFields)});
          console.log('Submitting to:', '${actionUrl}');

          // Override console.log to send messages to React Native
          const originalLog = console.log;
          console.log = function(...args) {
            window.ReactNativeWebView.postMessage('LOG:' + args.join(' '));
            originalLog.apply(console, args);
          };

          // Override console.error
          const originalError = console.error;
          console.error = function(...args) {
            window.ReactNativeWebView.postMessage('ERROR:' + args.join(' '));
            originalError.apply(console, args);
          };

          document.getElementById('payuForm').submit();
        </script>
      </body>
    </html>
  `;

  const handleNavigationStateChange = (navState) => {
    console.log('Navigation State Changed:', {
      url: navState.url,
      title: navState.title,
      loading: navState.loading,
      canGoBack: navState.canGoBack,
      canGoForward: navState.canGoForward,
    });

    // Check for PayU response URLs
    if (navState.url.includes('/api/payu/payment-success')) {
      console.log('Payment Success detected');
      Alert.alert('Success', 'Payment completed successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('PaymentSuccess') }
      ]);
    } else if (navState.url.includes('/api/payu/payment-failure')) {
      console.log('Payment Failure detected');
      Alert.alert('Failed', 'Payment was not successful.', [
        { text: 'OK', onPress: () => navigation.navigate('PaymentFailed') }
      ]);
    } else if (navState.url.includes('payu.in') && navState.title === 'Error') {
      console.log('PayU Error page detected');
      Alert.alert('Error', 'Payment gateway error occurred. Check server logs for details.');
    }
  };

  const handleMessage = (event) => {
    const message = event.nativeEvent.data;
    console.log('WebView Message:', message);

    if (message.startsWith('LOG:')) {
      console.log('WebView Console Log:', message.substring(4));
    } else if (message.startsWith('ERROR:')) {
      console.error('WebView Console Error:', message.substring(6));
    }
  };

  const handleError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.error('WebView Error:', nativeEvent);
    Alert.alert('Error', 'WebView encountered an error. Check console logs.');
  };

  const handleHttpError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.error('WebView HTTP Error:', nativeEvent);
    Alert.alert('Network Error', `HTTP ${nativeEvent.statusCode} error occurred.`);
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scalesPageToFit={true}
        startInLoadingState={true}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={handleMessage}
        onError={handleError}
        onHttpError={handleHttpError}
        injectedJavaScript={`
          // Additional debugging
          window.onerror = function(msg, url, line, col, error) {
            window.ReactNativeWebView.postMessage('WINDOW_ERROR:' + msg + ' at ' + line + ':' + col);
            return false;
          };
        `}
      />
    </View>
  );
};

export default PayUWebView;