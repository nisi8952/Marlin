// Modern vertex shader for terrain with ambient occlusion
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vColor;
varying float vAO;

attribute float ao;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = position;
  vColor = color;
  vAO = ao;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
