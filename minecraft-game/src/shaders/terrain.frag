// Modern fragment shader with atmospheric effects
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vColor;
varying float vAO;

uniform vec3 sunDirection;
uniform vec3 fogColor;
uniform float fogDensity;

void main() {
  // Basic lighting
  vec3 normal = normalize(vNormal);
  float diffuse = max(dot(normal, sunDirection), 0.0);

  // Ambient occlusion
  float ao = mix(0.5, 1.0, vAO);

  // Combine lighting
  vec3 lighting = vec3(0.3) + vec3(0.7) * diffuse;
  vec3 finalColor = vColor * lighting * ao;

  // Atmospheric fog
  float depth = gl_FragCoord.z / gl_FragCoord.w;
  float fogFactor = exp(-fogDensity * depth);
  fogFactor = clamp(fogFactor, 0.0, 1.0);

  finalColor = mix(fogColor, finalColor, fogFactor);

  gl_FragColor = vec4(finalColor, 1.0);
}
