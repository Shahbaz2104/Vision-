import React, { Component, ReactNode } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { AlertTriangle, RefreshCw } from 'lucide-react-native';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <View className="flex-1 bg-white dark:bg-gray-950 items-center justify-center px-8">
          <View className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/30 items-center justify-center mb-4">
            <AlertTriangle size={28} color="#ef4444" />
          </View>
          <Text className="text-xl font-bold text-gray-800 dark:text-gray-100 text-center mb-2">
            Something went wrong
          </Text>
          <Text className="text-sm text-gray-400 dark:text-gray-400 text-center mb-6 leading-5">
            {this.state.error?.message || 'An unexpected error occurred'}
          </Text>
          <TouchableOpacity
            onPress={this.handleRetry}
            className="flex-row items-center bg-primary-500 px-6 py-3 rounded-2xl"
            accessibilityLabel="Retry"
            accessibilityRole="button"
          >
            <RefreshCw size={18} color="#ffffff" />
            <Text className="text-white font-bold ml-2">Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
