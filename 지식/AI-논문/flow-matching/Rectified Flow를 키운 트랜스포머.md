# Rectified Flow를 키운 트랜스포머

- 기록일: 2026-12-03
- 출처: Patrick Esser, Sumith Kulal, Andreas Blattmann, Rahim Entezari, Jonas Müller, Harry Saini, Yam Levi, Dominik Lorenz, Axel Sauer, Frederic Boesel, Dustin Podell, Tim Dockhorn, Zion English, Kyle Lacey, Alex Goodwin, Yannik Marek, Robin Rombach. Scaling Rectified Flow Transformers for High-Resolution Image Synthesis. arXiv:2403.03206, 2024-03-05. https://arxiv.org/abs/2403.03206
- 관련: [[흐름 매칭 개요]] [[Rectified Flow]] [[Flow Matching]]
- 태그: #AI논문 #RectifiedFlow #이미지생성

[[Rectified Flow]]를 고해상도 이미지까지 트랜스포머로 키운 논문이다. 성능 표의 숫자는 원문 칸을 대조하지 않았으므로 적지 않는다.

## 논문이 말하는 것

초록은 이렇게 시작한다. diffusion model은 데이터가 noise로 가는 경로를 거꾸로 풀어 데이터를 만든다. rectified flow는 데이터와 noise를 직선으로 잇는 공식이다. 이론이 더 낫고 개념이 단순한데도, 그 시점에 주류 공식이 되지는 않았다고 본다. 논문은 이 공식을 트랜스포머로 키워 고해상도 이미지를 합성한다.

직선 공식 자체는 [[Rectified Flow]]에 있다. $X_t=t X_1+(1-t)X_0$이고 회귀 목표는 $X_1-X_0$이다. 이 논문은 그 공식을 큰 이미지 모델의 뼈대로 쓴 점에서 기여한다. 어떤 깊이, 어떤 해상도, 어떤 FID인지는 여기서 표를 대조하지 않았다.

## 비유

실험실에서 되던 직선 도로를 도시 전체의 교통망 크기로 깐다. 도로 규칙(직선 flow)은 같고 길을 계산하는 신경망의 규모와 이미지라는 화물이 바뀐다.

## 파인만식 정리

데이터와 noise를 잇는 직선의 방향을 regression으로 배우는 [[Rectified Flow]] 공식을 그대로 두고, 그걸 큰 트랜스포머에 올려 고해상도 이미지까지 키운 논문이다.

diffusion model은 데이터가 noise로 가는 경로를 거꾸로 풀어 데이터를 만든다. rectified flow는 그 경로를 데이터와 noise를 잇는 직선 $X_t=t X_1+(1-t)X_0$로 정하고, 모델이 직선 위 점에서 그 방향 $X_1-X_0$을 맞추게 한다. 초록은 이 공식이 이론이 더 낫고 개념이 단순한데도 그 시점에 주류 공식이 되지는 않았다고 본다. 이 논문은 loss를 새로 만들지 않는다. 그 직선 공식을 큰 이미지 모델의 뼈대로 삼아 트랜스포머로 규모를 키운 것이 기여다. 비유대로 도로 규칙은 같고, 길을 계산하는 신경망의 규모와 이미지라는 화물이 바뀐다.

### 스스로 묻고 답하기

1. 새 loss인가? 아니다. 직선 rectified flow를 큰 트랜스포머에 올린 논문이다.
2. diffusion과 어디가 다른가? noise를 예측하는 곡선 경로 대신, 데이터와 noise를 잇는 직선의 방향을 배운다.
3. 숫자를 왜 안 적나? 벤치마크 표는 이 노트를 쓸 때 원문에서 칸마다 확인하지 않았다. 확인하지 않은 수는 넣지 않는다.

### 아직 막히는 곳

- 초록이 rectified flow의 이론이 더 낫다고 할 때, 무엇이 어떻게 낫다는 말인가? 노트는 그 근거를 옮기지 않았다.
- 직선 공식을 큰 트랜스포머에 올리면서 깊이와 해상도는 어떻게 정했고, 규모를 키울수록 결과가 어떻게 변했나? 표를 대조하지 않아 노트로는 답할 수 없다.
