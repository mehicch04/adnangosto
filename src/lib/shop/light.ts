const studio = `
uniform float uSwing;

float ramp(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

vec3 home(vec3 v) {
  vec3 w = normalize((vec4(v, 0.0) * viewMatrix).xyz);
  float c = cos(uSwing);
  float s = sin(uSwing);
  return vec3(c * w.x - s * w.z, w.y, s * w.x + c * w.z);
}

vec3 bounce(vec3 n) {
  float level = 1.07 + 0.075 * n.z - 0.03 * n.x - 0.145 * n.z * n.z + 0.2 * n.y + 0.08 * n.y * n.y;
  return level * vec3(1.0 - 0.006 * n.x, 1.0, 0.995 + 0.012 * n.x);
}

float strip(float turn, float y, float at, float wide, float low, float high, float soft, float blur) {
  float s = soft + blur;
  float h = 0.12 + blur * 0.8;
  return ramp(wide + s, wide - s, abs(turn - at))
    * ramp(low - h, low + h, y)
    * ramp(high + h, high - h, y);
}

vec3 glow(vec3 v, float roughness) {
  float blur = 2.1 * roughness * roughness;
  float h = blur * 0.8;
  float turn = atan(v.x, v.z);
  float side = abs(turn);
  float level = ramp(-0.75 - h, -0.45 + h, v.y) * ramp(0.85 + h, 0.55 - h, v.y);
  vec3 c = vec3(0.34, 0.342, 0.35);
  c = mix(c, vec3(0.95, 0.95, 0.935), ramp(-0.30 + h, -0.80 - h, v.y));
  c += vec3(2.1, 2.1, 2.08) * ramp(0.62 - h, 0.97 + h, v.y);
  c = mix(c, vec3(0.8), ramp(2.05 - blur, 2.75 + blur, side) * level);
  c = mix(c, vec3(0.1, 0.101, 0.106), ramp(1.0 + blur, 0.55 - blur, side) * level * 0.95);
  c += vec3(5.4, 5.35, 5.25) * strip(turn, v.y, -1.36, 0.34, -0.62, 0.74, 0.07, blur);
  c += vec3(3.6, 3.65, 3.75) * strip(turn, v.y, 1.55, 0.22, -0.62, 0.74, 0.06, blur);
  c += vec3(0.75, 0.75, 0.76) * strip(turn, v.y, 0.1, 0.2, -0.5, 0.6, 0.16, blur);
  return c;
}
`;

const falling = `
irradiance += PI * bounce(home(geometryNormal));
vec3 ray = reflect(-geometryViewDir, geometryNormal);
radiance += glow(home(mix(ray, geometryNormal, pow4(material.roughness))), material.roughness);
#ifdef USE_CLEARCOAT
  clearcoatRadiance += glow(home(reflect(-geometryViewDir, geometryClearcoatNormal)), material.clearcoatRoughness);
#endif
`;

export function light(fragmentShader: string) {
  return fragmentShader
    .replace("#include <common>", `#include <common>\n${studio}`)
    .replace("#include <lights_fragment_maps>", falling);
}
