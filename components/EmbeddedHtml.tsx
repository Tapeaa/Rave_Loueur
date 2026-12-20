import { createElement, useEffect, useRef } from 'react';
import { Platform, ViewStyle } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

type Props = {
  html?: string;
  uri?: string;
  style?: ViewStyle;
  onMessage?: (data: string) => void;
};

function withWebBridge(html: string) {
  if (!html.includes('ReactNativeWebView')) return html;
  const script =
    '<script>window.ReactNativeWebView=window.ReactNativeWebView||{postMessage:function(data){window.parent.postMessage(String(data),"*");}};</script>';
  if (html.includes('<head>')) return html.replace('<head>', `<head>${script}`);
  return script + html;
}

function WebFrame({ html, uri, onMessage }: Props) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (!onMessage) return;
    const onWinMessage = (event: MessageEvent) => {
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      if (typeof event.data === 'string') onMessage(event.data);
    };
    window.addEventListener('message', onWinMessage);
    return () => window.removeEventListener('message', onWinMessage);
  }, [onMessage]);

  return createElement('iframe', {
    ref: (node: HTMLIFrameElement | null) => {
      iframeRef.current = node;
    },
    title: 'Contenu',
    src: html ? undefined : uri,
    srcDoc: html ? withWebBridge(html) : undefined,
    style: {
      border: 'none',
      width: '100%',
      height: '100%',
      flex: 1,
      backgroundColor: '#ffffff',
    },
  });
}

/** WebView native, iframe sur le navigateur (react-native-webview n'affiche rien sur le web). */
export function EmbeddedHtml({ html, uri, style, onMessage }: Props) {
  if (Platform.OS === 'web') {
    return <WebFrame html={html} uri={uri} onMessage={onMessage} />;
  }

  return (
    <WebView
      source={html ? { html } : { uri: uri || 'about:blank' }}
      style={[{ flex: 1, backgroundColor: '#f8f9fa' }, style]}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled
      showsVerticalScrollIndicator
      onMessage={(event: WebViewMessageEvent) => onMessage?.(event.nativeEvent.data)}
    />
  );
}
