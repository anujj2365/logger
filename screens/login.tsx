import { StatusBar, StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

type LoginScreenProps = {
    onNavigateBack?: () => void;
    onNavigateToSignUp?: () => void;
    onNavigateToForgotPassword?: () => void;
    onAuthComplete?: () => void;
};

export default function LoginScreen({ onNavigateBack, onNavigateToSignUp, onNavigateToForgotPassword, onAuthComplete }: LoginScreenProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otpInput, setOtpInput] = useState('');
    const [otpStateId, setOtpStateId] = useState('');
    const [statusText, setStatusText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const EMAIL_OTP_API_KEY = '96f4330c-17da-48c5-a5e6-ef46cee5dd99';
    const EMAIL_OTP_API_SECRET = 'd4tso5lvrvjs73kpte40.abqXmkL6gtctjt9XNdQzRi';
    const MOJOAUTH_SEND_OTP_URL = 'https://api.mojoauth.com/users/emailotp';
    const MOJOAUTH_VERIFY_OTP_URL = 'https://api.mojoauth.com/users/emailotp/verify';

    const sendOtp = async () => {
        if (!email.trim()) {
            setStatusText('Enter your email to receive an OTP.');
            return;
        }
        if (!password) {
            setStatusText('Enter your password.');
            return;
        }
        setIsSending(true);
        setStatusText('Sending OTP...');
        try {
            const resp = await fetch(MOJOAUTH_SEND_OTP_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-API-Key': EMAIL_OTP_API_KEY,
                    'X-API-Secret': EMAIL_OTP_API_SECRET,
                },
                body: JSON.stringify({ email }),
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok) {
                throw new Error(data?.message || 'Failed to send OTP. Please try again.');
            }
            if (data?.state_id) {
                setOtpStateId(data.state_id);
            }
            setOtpSent(true);
            setStatusText('OTP sent to your email. Enter it below.');
        } catch (err: any) {
            setStatusText(err?.message || 'Unable to send OTP right now.');
        } finally {
            setIsSending(false);
        }
    };

    const verifyOtp = async () => {
        if (!otpStateId) {
            setStatusText('Send OTP first.');
            return;
        }
        if (!otpInput.trim()) {
            setStatusText('Enter the OTP sent to your email.');
            return;
        }
        setStatusText('Verifying OTP...');
        try {
            const resp = await fetch(MOJOAUTH_VERIFY_OTP_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-API-Key': EMAIL_OTP_API_KEY,
                    'X-API-Secret': EMAIL_OTP_API_SECRET,
                },
                body: JSON.stringify({ state_id: otpStateId, otp: otpInput.trim() }),
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok) {
                throw new Error(data?.message || 'Invalid OTP. Please try again.');
            }
            setStatusText('Verified! Logging you in…');
            onAuthComplete && onAuthComplete();
        } catch (err: any) {
            setStatusText(err?.message || 'Invalid OTP. Please try again.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.content}>
                {/* Header */}
                <Text style={styles.title}>Welcome Back</Text>

                {/* Email Input */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>

                {/* Password Input */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Password</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your password"
                        placeholderTextColor="#9CA3AF"
                        secureTextEntry
                        autoCapitalize="none"
                        value={password}
                        onChangeText={setPassword}
                    />
                </View>

                {/* Forgot Password */}
                <TouchableOpacity 
                    style={styles.forgotPasswordContainer}
                    onPress={() => onNavigateToForgotPassword && onNavigateToForgotPassword()}
                >
                    <Text style={styles.forgotPassword}>Forgot Password?</Text>
                </TouchableOpacity>

                {/* Login Button */}
                {!otpSent ? (
                    <TouchableOpacity
                        style={[styles.loginButton, isSending && { opacity: 0.6 }]}
                        onPress={sendOtp}
                        disabled={isSending}
                    >
                        <Text style={styles.loginButtonText}>{isSending ? 'Sending...' : 'Send OTP & Login'}</Text>
                    </TouchableOpacity>
                ) : (
                    <>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter OTP"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="number-pad"
                            value={otpInput}
                            onChangeText={setOtpInput}
                        />
                        <TouchableOpacity
                            style={styles.loginButton}
                            onPress={verifyOtp}
                        >
                            <Text style={styles.loginButtonText}>Verify OTP</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={sendOtp} style={{ alignSelf: 'center', marginBottom: 12 }}>
                            <Text style={{ color: '#000', fontWeight: '600' }}>Resend OTP</Text>
                        </TouchableOpacity>
                    </>
                )}

                {statusText ? (
                    <Text
                        style={[
                            styles.statusText,
                            statusText.toLowerCase().includes('invalid otp') && { color: '#B00020', fontSize: 18, fontWeight: '700' },
                        ]}
                    >
                        {statusText}
                    </Text>
                ) : null}

                {/* Divider */}
                <View style={styles.dividerContainer}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* Google Login Button (icon removed to avoid extra dependency) */}
                <TouchableOpacity style={styles.googleButton}>
                    <Text style={styles.googleButtonText}>Continue with Google</Text>
                </TouchableOpacity>

                {/* Sign Up Link */}
                <View style={styles.signUpContainer}>
                    <Text style={styles.signUpText}>Don't have an account? </Text>
                    <TouchableOpacity onPress={() => onNavigateToSignUp && onNavigateToSignUp()}>
                        <Text style={styles.signUpLink}>Sign Up</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
        textAlign: 'center',
        marginBottom: 40,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#000',
        backgroundColor: '#fff',
    },
    forgotPasswordContainer: {
        alignItems: 'flex-end',
        marginBottom: 30,
    },
    forgotPassword: {
        fontSize: 14,
        color: '#000',
        textDecorationLine: 'underline',
    },
    loginButton: {
        backgroundColor: '#000',
        paddingVertical: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 30,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E5E7EB',
    },
    dividerText: {
        marginHorizontal: 16,
        fontSize: 14,
        color: '#9CA3AF',
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        paddingVertical: 18,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 30,
        gap: 10,
    },
    googleButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    signUpContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    signUpText: {
        fontSize: 14,
        color: '#9CA3AF',
    },
    signUpLink: {
        fontSize: 14,
        color: '#000',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    statusText: {
        textAlign: 'center',
        color: '#6B7280',
        marginTop: 8,
    },
});