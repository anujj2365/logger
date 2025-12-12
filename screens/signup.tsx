import { StatusBar, StyleSheet, Text, View, TextInput, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import Svg, { Path, Circle, Line } from 'react-native-svg';

type SignUpScreenProps = {
    onNavigateBack?: () => void;
    onNavigateToLogin?: () => void;
    onAuthComplete?: () => void;
};

export default function SignUpScreen({ onNavigateBack, onNavigateToLogin, onAuthComplete }: SignUpScreenProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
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
        if (!password || password.length < 6) {
            setStatusText('Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setStatusText('Passwords do not match.');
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
            // MojoAuth returns state_id for verification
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
            setStatusText('Verified! Creating your account…');
            onAuthComplete && onAuthComplete();
        } catch (err: any) {
            setStatusText(err?.message || 'Invalid OTP. Please try again.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.content}>
                {/* Back Button */}
                <Pressable style={styles.backButton} onPress={() => onNavigateBack && onNavigateBack()}>
                    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                        <Path d="M19 12H5M12 19l-7-7 7-7" stroke="#0F172A" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                </Pressable>

                {/* Header */}
                <Text style={styles.title}>Create an account</Text>

                {/* Email Input */}
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />

                {/* Password Input */}
                <View style={styles.passwordContainer}>
                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Password"
                        placeholderTextColor="#9CA3AF"
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        value={password}
                        onChangeText={setPassword}
                    />
                    <Pressable
                        style={styles.eyeIcon}
                        onPress={() => setShowPassword(!showPassword)}
                    >
                        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                            {showPassword ? (
                                <>
                                    <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#9CA3AF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                    <Circle cx="12" cy="12" r="3" stroke="#9CA3AF" strokeWidth={2} />
                                </>
                            ) : (
                                <>
                                    <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="#9CA3AF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                    <Line x1="1" y1="1" x2="23" y2="23" stroke="#9CA3AF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                </>
                            )}
                        </Svg>
                    </Pressable>
                </View>

                {/* Confirm Password Input */}
                <View style={styles.passwordContainer}>
                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Confirm Password"
                        placeholderTextColor="#9CA3AF"
                        secureTextEntry={!showConfirmPassword}
                        autoCapitalize="none"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                    />
                    <Pressable
                        style={styles.eyeIcon}
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                            {showConfirmPassword ? (
                                <>
                                    <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#9CA3AF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                    <Circle cx="12" cy="12" r="3" stroke="#9CA3AF" strokeWidth={2} />
                                </>
                            ) : (
                                <>
                                    <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="#9CA3AF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                    <Line x1="1" y1="1" x2="23" y2="23" stroke="#9CA3AF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                </>
                            )}
                        </Svg>
                    </Pressable>
                </View>

                {/* Sign Up Button */}
                {!otpSent ? (
                    <TouchableOpacity
                        style={[styles.signUpButton, isSending && { opacity: 0.6 }]}
                        onPress={sendOtp}
                        disabled={isSending}
                    >
                        <Text style={styles.signUpButtonText}>{isSending ? 'Sending...' : 'Send OTP & Sign Up'}</Text>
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
                            style={styles.signUpButton}
                            onPress={verifyOtp}
                        >
                            <Text style={styles.signUpButtonText}>Verify OTP</Text>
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
                    <Text style={styles.dividerText}>OR</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* Google Sign Up Button (icon removed to avoid extra dependency) */}
                <TouchableOpacity style={styles.googleButton}>
                    <Text style={styles.googleButtonText}>Continue with Google</Text>
                </TouchableOpacity>

                {/* Login Link */}
                <View style={styles.loginContainer}>
                    <Text style={styles.loginText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => onNavigateToLogin && onNavigateToLogin()}>
                        <Text style={styles.loginLink}>Log In</Text>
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
        paddingTop: 20,
    },
    backButton: {
        alignSelf: 'flex-start',
        padding: 8,
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
        textAlign: 'center',
        marginBottom: 40,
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
        marginBottom: 16,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        marginBottom: 16,
        backgroundColor: '#fff',
    },
    passwordInput: {
        flex: 1,
        paddingVertical: 16,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#000',
    },
    eyeIcon: {
        padding: 8,
    },
    signUpButton: {
        backgroundColor: '#000',
        paddingVertical: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 100,
        marginBottom: 30,
    },
    signUpButtonText: {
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
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        fontSize: 14,
        color: '#9CA3AF',
    },
    loginLink: {
        fontSize: 14,
        color: '#000',
        fontWeight: 'bold',
    },
    statusText: {
        textAlign: 'center',
        color: '#6B7280',
        marginTop: 8,
    },
});