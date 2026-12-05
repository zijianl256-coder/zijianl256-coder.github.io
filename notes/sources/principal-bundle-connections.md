# 主丛上的联络

向量丛上的联络常在一张局部图里写成

$$
d_A=d+\omega.
$$

这很容易让人把联络误认为"一个矩阵值 $1$-形式".但换一组局部标架,$\omega$ 会多出 $g^{-1}dg$ 项;它并不按张量的规则变换.主丛语言的作用,就是把这件事还原为一个真正的全局几何对象.

本文按下面的顺序建立概念:

$$
\text{向量丛}
\longrightarrow
\text{向量丛联络}
\longrightarrow
\text{主丛}
\longrightarrow
\text{主丛联络}.
$$

固定约定:主丛上的群作用写在右边,局部截面在交集上满足

$$
s_\beta=s_\alpha\cdot g_{\alpha\beta}.
$$

若采用左作用或相反的转移函数约定,以下公式会出现逆矩阵或符号变化.

## 1. 向量丛:每一点上放一个向量空间

设 $M$ 是光滑流形,$\mathbb F$ 是 $\mathbb R$ 或 $\mathbb C$.一个秩 $r$ 的 $\mathbb F$-向量丛是一个光滑满射

$$
\pi:E\longrightarrow M
$$

并满足局部平凡性:对每个 $x\in M$,存在邻域 $U$ 和保持纤维线性结构的微分同胚

$$
\Phi_U:E|_U\longrightarrow U\times\mathbb F^r,
$$

使得 $\operatorname{pr}_1\circ\Phi_U=\pi$.纤维

$$
E_x=\pi^{-1}(x)
$$

因此是一个 $r$ 维向量空间.

在两张局部平凡化 $U_\alpha,U_\beta$ 的交集上,坐标由一个光滑映射

$$
g_{\alpha\beta}:U_\alpha\cap U_\beta\longrightarrow GL(r,\mathbb F)
$$

联系,并满足 cocycle 条件

$$
g_{\alpha\beta}g_{\beta\gamma}=g_{\alpha\gamma}.
$$

它保证三张图上的粘合是一致的.

一个截面是满足 $\pi\circ\sigma=\operatorname{id}_M$ 的光滑映射 $\sigma:M\to E$.在 $U_\alpha$ 上,截面写成一个 $\mathbb F^r$-值函数 $\sigma_\alpha$;在交集上它们满足

$$
\sigma_\alpha=g_{\alpha\beta}\sigma_\beta.
\tag{1}
$$

这只是在说:同一个纤维向量换了一组基,它的坐标随之改变.

### 一个局部截面为什么通常不能平凡化向量丛

秩 $r>1$ 时,一个局部截面只在每个纤维中选出一个向量;要给出 $E_x$ 的全部坐标,需要 $r$ 个处处线性无关的局部截面,即一组**局部标架**.因此

$$
\text{局部标架}
\Longleftrightarrow
\text{向量丛的局部平凡化}.
$$

只有对线丛,处处非零的一个局部截面才足以给出局部平凡化.

## 2. 为什么截面不能直接求导

普通函数 $f:M\to\mathbb F$ 的值都在同一个数域中,所以可以比较 $f(x)$ 与 $f(y)$ 并定义导数.

但截面满足

$$
\sigma(x)\in E_x,
\qquad
\sigma(y)\in E_y.
$$

当 $x\ne y$ 时,$E_x$ 与 $E_y$ 是不同的向量空间,$\sigma(y)-\sigma(x)$ 没有天然意义.联络提供的正是"比较邻近纤维"的规则.

## 3. 向量丛上的联络

记 $\mathfrak X(M)=\Gamma(TM)$.一个联络可以首先定义为协变导数

$$
\nabla:\mathfrak X(M)\times\Gamma(E)\longrightarrow\Gamma(E),
\qquad (X,\sigma)\longmapsto\nabla_X\sigma,
$$

满足:

$$
\nabla_{fX+Y}\sigma
=f\nabla_X\sigma+\nabla_Y\sigma,
\tag{2}
$$

$$
\nabla_X(f\sigma)
=X(f)\sigma+f\nabla_X\sigma.
\tag{3}
$$

这里 (2) 中 $f$ 是实值光滑函数;(3) 中 $f$ 取值于相应的数域.还要求 $\nabla_X$ 对截面加法线性.

式 (2) 表示 $\nabla_X\sigma$ 在一点处只依赖于 $X$ 在该点的值;式 (3) 是导数的 Leibniz 法则.它也说明 $\nabla_X$ 不是关于截面的 $C^\infty(M)$-线性映射.

### 同一个定义的 $d_A$ 形式

把所有方向的协变导数打包起来,得到

$$
d_A:\Gamma(E)\longrightarrow\Omega^1(M;E),
$$

其中

$$
(d_A\sigma)(X)=\nabla_X\sigma.
\tag{4}
$$

反过来,任何满足 Leibniz 法则

$$
d_A(f\sigma)=df\otimes\sigma+f\,d_A\sigma
\tag{5}
$$

的映射 $d_A$ 都由 (4) 定义出协变导数.因此两种定义完全等价.

> **类比.** $d_A\sigma$ 更接近普通函数的全微分 $df$ 或向量值函数的 Jacobian;$\nabla_X\sigma$ 则对应沿方向 $X$ 的方向导数.只有在选定度量并升指标以后,$d_A\sigma$ 才能与 gradient 相联系.

## 4. 局部表示:$d_A=d+\omega_\alpha$

先考虑平凡丛 $E=M\times\mathbb F^r$.截面就是列向量值函数 $\sigma$.任一联络都可唯一写成

$$
d_A\sigma=d\sigma+\omega\sigma,
$$

其中

$$
\omega\in\Omega^1(M;\mathfrak{gl}(r,\mathbb F))
$$

是矩阵值 $1$-形式.沿向量场 $X$ 取值,便有

$$
\nabla_X\sigma=X(\sigma)+\omega(X)\sigma.
$$

一般向量丛只是在每个局部平凡化 $U_\alpha$ 上得到这个形式:

$$
(d_A\sigma)_\alpha
=d\sigma_\alpha+\omega_\alpha\sigma_\alpha.
\tag{6}
$$

其中 $\omega_\alpha$ 是 $U_\alpha$ 上的局部联络矩阵.

由 (1) 和"$d_A\sigma$ 也是 $E$-值 $1$-形式"可得

$$
d\sigma_\alpha+\omega_\alpha\sigma_\alpha
=g_{\alpha\beta}
\bigl(d\sigma_\beta+\omega_\beta\sigma_\beta\bigr).
$$

代入 $\sigma_\beta=g_{\alpha\beta}^{-1}\sigma_\alpha$,并展开外微分,得到

$$
\boxed{
\omega_\alpha
=g_{\alpha\beta}\,d(g_{\alpha\beta}^{-1})
+g_{\alpha\beta}\omega_\beta g_{\alpha\beta}^{-1}.
}
\tag{7}
$$

这里 $g_{\alpha\beta}\,d(g_{\alpha\beta}^{-1})$ 是矩阵值函数与矩阵值 $1$-形式的乘积.前面的 $\,$ 只是 LaTeX 的细间距命令,不是逗号.

### 4.1 公式 (7) 的逐步推导

为缩短记号,在 $U_\alpha\cap U_\beta$ 上写

$$
g=g_{\alpha\beta}.
$$

由截面的坐标变换 (1),

$$
\sigma_\alpha=g\sigma_\beta,
\qquad
\sigma_\beta=g^{-1}\sigma_\alpha.
\tag{7a}
$$

$d_A\sigma$ 是 $E$-值 $1$-形式,所以它的局部代表也按同一个 $g$ 变换:

$$
(d_A\sigma)_\alpha=g(d_A\sigma)_\beta.
\tag{7b}
$$

将局部表达式 (6) 代入 (7b),得到

$$
d\sigma_\alpha+\omega_\alpha\sigma_\alpha
=g\bigl(d\sigma_\beta+\omega_\beta\sigma_\beta\bigr).
\tag{7c}
$$

现在只把右边改写成 $\alpha$-坐标.由 (7a),

$$
\begin{aligned}
g\bigl(d\sigma_\beta+\omega_\beta\sigma_\beta\bigr)
&=g\bigl(d(g^{-1}\sigma_\alpha)+\omega_\beta g^{-1}\sigma_\alpha\bigr)\\
&=g\bigl(d(g^{-1})\sigma_\alpha+g^{-1}d\sigma_\alpha
  +\omega_\beta g^{-1}\sigma_\alpha\bigr)\\
&=d\sigma_\alpha
 +\bigl(g\,d(g^{-1})+g\omega_\beta g^{-1}\bigr)\sigma_\alpha.
\end{aligned}
\tag{7d}
$$

第二行使用的是 Leibniz 法则

$$
d(g^{-1}\sigma_\alpha)
=d(g^{-1})\sigma_\alpha+g^{-1}d\sigma_\alpha.
$$

这里没有负号,因为 $g^{-1}$ 是矩阵值 $0$-形式.

将 (7d) 代回 (7c),两边的 $d\sigma_\alpha$ 抵消,于是

$$
\Bigl[
\omega_\alpha-g\,d(g^{-1})-g\omega_\beta g^{-1}
\Bigr]\sigma_\alpha=0.
$$

最后一步不能把一个固定的 $\sigma_\alpha$ 直接"约掉".正确理由是:该等式对每个局部截面都成立.固定一点 $x$,并任取 $v\in\mathbb F^r$,可以选一个局部截面使 $\sigma_\alpha(x)=v$.因此方括号中的线性映射在 $x$ 处作用于任意 $v$ 都为零,它本身只能为零.这就得到 (7).

从恒等式 $gg^{-1}=I$ 出发,

$$
0=d(gg^{-1})=(dg)g^{-1}+g\,d(g^{-1}),
$$

故

$$
g\,d(g^{-1})=-(dg)g^{-1}.
\tag{7e}
$$

这说明 (7) 还可写成

$$
\omega_\alpha
=g\omega_\beta g^{-1}-(dg)g^{-1}.
$$

左乘 $g^{-1}$ 且右乘 $g$,再使用 $d(g^{-1})g=-g^{-1}dg$,便得到等价形式

$$
\boxed{
\omega_\beta
=g_{\alpha\beta}^{-1}\omega_\alpha g_{\alpha\beta}
+g_{\alpha\beta}^{-1}dg_{\alpha\beta}.
}
\tag{8}
$$

若 $g_{\alpha\beta}$ 是常矩阵,最后一项消失,(8) 才退化为普通的换基公式.由此可见,联络矩阵本身不是张量.

若 $E$ 带有纤维度量或 Hermitian 度量,还可以要求联络保持该度量.此时局部联络矩阵分别取值于 $\mathfrak{so}(r)$ 或 $\mathfrak u(r)$;这就是正交联络和 unitary 联络.

## 5. 主丛:把所有标架收集起来

设 $M$ 和 $P$ 是光滑流形,$G$ 是李群.一个**右主 $G$-丛**由以下数据组成:

$$
\pi:P\longrightarrow M,
\qquad
R:P\times G\longrightarrow P,
\qquad
R(p,g)=p\cdot g.
$$

它们须满足下列条件.

1. $\pi$ 是光滑满射 submersion.

2. $R$ 是光滑右作用:

$$
(p\cdot g_1)\cdot g_2=p\cdot(g_1g_2),
\qquad
p\cdot e=p.
$$

对固定的 $g\in G$,记

$$
R_g:P\longrightarrow P,
\qquad
R_g(p)=p\cdot g.
$$

由作用律,$R_g$ 是微分同胚,其逆为 $R_{g^{-1}}$.

3. 作用保持底点:

$$
\pi(p\cdot g)=\pi(p).
\tag{9a}
$$

4. 每个纤维 $P_x=\pi^{-1}(x)$ 是一个 $G$-torsor.也就是说,对任意 $p,q\in P_x$,存在唯一的 $g\in G$ 使得

$$
q=p\cdot g.
\tag{9b}
$$

等价地,右作用在每个纤维上既自由又传递.

5. 存在开覆盖 $\{U_\alpha\}$ 以及保持右作用的局部平凡化

$$
\Phi_\alpha:\pi^{-1}(U_\alpha)
\longrightarrow U_\alpha\times G
$$

使得

$$
\operatorname{pr}_1\circ\Phi_\alpha=\pi,
$$

并且若 $\Phi_\alpha(p)=(x,h)$,则

$$
\Phi_\alpha(p\cdot g)=(x,hg).
\tag{9c}
$$

条件 (9b) 描述每根纤维的代数结构,条件 (9c) 则保证这种结构在底流形上局部光滑地拼合.严格地说,(9c) 已经蕴含纤维上作用自由且传递;保留 (9b) 是为了明确主丛纤维并不是向量空间,而是一个没有指定单位元的 $G$ 的副本.

### 局部截面,局部平凡化和转移函数

由局部平凡化定义局部截面

$$
s_\alpha(x)=\Phi_\alpha^{-1}(x,e).
$$

反过来,若已知局部截面 $s_\alpha:U_\alpha\to P$,则

$$
\Psi_\alpha:U_\alpha\times G\longrightarrow\pi^{-1}(U_\alpha),
\qquad
(x,g)\longmapsto s_\alpha(x)\cdot g
$$

是等变局部平凡化.这一步依赖 (9b) 中的唯一性.

在交集 $U_\alpha\cap U_\beta$ 上,两局部截面落在同一纤维中,故存在唯一的光滑映射

$$
g_{\alpha\beta}:U_\alpha\cap U_\beta\longrightarrow G
$$

使

$$
s_\beta=s_\alpha\cdot g_{\alpha\beta}.
\tag{9d}
$$

在三重交集上,作用律和唯一性给出

$$
g_{\alpha\beta}g_{\beta\gamma}=g_{\alpha\gamma},
\qquad
g_{\alpha\alpha}=e,
\qquad
g_{\beta\alpha}=g_{\alpha\beta}^{-1}.
\tag{9e}
$$

此外,主丛存在全局截面当且仅当它是平凡主丛.若 $s:M\to P$ 是全局截面,则

$$
M\times G\longrightarrow P,
\qquad
(x,g)\longmapsto s(x)\cdot g
$$

给出全局等变平凡化.

### 两个基本例子

- 平凡主丛 $M\times G\to M$,右作用为 $(x,h)\cdot g=(x,hg)$.
- 若 $E\to M$ 是秩 $r$ 的向量丛,则它的标架丛 $\operatorname{Fr}(E)\to M$ 是主 $GL(r,\mathbb F)$-丛.一点 $p\in\operatorname{Fr}(E)_x$ 本身就是 $E_x$ 的一组有序基.

于是,向量丛的一组局部标架正好是其标架主丛的一个局部截面.这就是主丛和向量丛语言之间的第一座桥.

## 6. 主丛上的联络:水平空间定义

对 $p\in P$,令

$$
V_p=\ker(d\pi_p)\subset T_pP.
$$

它称为竖直空间,描述只在纤维中运动的方向.

一个主丛联络是在每一点选择子空间 $H_p\subset T_pP$,使

$$
T_pP=H_p\oplus V_p,
\tag{10}
$$

并且群作用保持这一选择:

$$
(dR_g)_p(H_p)=H_{p\cdot g}.
\tag{11}
$$

$H_p$ 称为水平空间.它规定了沿底流形一条路径移动时,怎样让纤维中的标架"尽量不转".

具体地,若 $\gamma:[0,1]\to M$ 是路径,$p\in P_{\gamma(0)}$,则要求

$$
\pi\circ\widetilde\gamma=\gamma,
\qquad
\dot{\widetilde\gamma}(t)\in H_{\widetilde\gamma(t)}
$$

的提升路径称为水平提升;它给出平行移动.

## 7. 主丛联络的形式定义

令 $\mathfrak g$ 是 $G$ 的李代数.对 $\xi\in\mathfrak g$,定义基本竖直向量场

$$
\xi_P(p)=\left.\frac{d}{dt}\right|_{t=0}p\cdot\exp(t\xi).
$$

一个主丛联络也可以定义为一个 $\mathfrak g$-值 $1$-形式

$$
\theta\in\Omega^1(P;\mathfrak g)
$$

满足

$$
\theta(\xi_P)=\xi,
\tag{12}
$$

$$
R_g^*\theta=\operatorname{Ad}_{g^{-1}}\theta.
\tag{13}
$$

(12) 说明 $\theta$ 能识别竖直方向;(13) 说明这种识别与纤维中的右作用相容.它与水平空间定义等价,关系为

$$
\boxed{H_p=\ker\theta_p.}
$$

因此 $\theta$ 记录切向量的竖直部分,水平向量恰好是 $\theta$ 取零的向量.

## 8. 从主丛联络得到局部 gauge potential

取局部截面 $s_\alpha:U_\alpha\to P$,把 $\theta$ 拉回到底流形:

$$
A_\alpha=s_\alpha^*\theta
\in\Omega^1(U_\alpha;\mathfrak g).
$$

$A_\alpha$ 是局部联络形式,也常被称为 gauge potential.它不是主丛联络本身,而是主丛联络在一个局部截面下的表示.

交集上若

$$
s_\beta=s_\alpha\cdot g_{\alpha\beta},
$$

则由 (13) 和对乘积 $s_\alpha g_{\alpha\beta}$ 的微分,得到

$$
\boxed{
A_\beta
=\operatorname{Ad}_{g_{\alpha\beta}^{-1}}A_\alpha
+g_{\alpha\beta}^{-1}dg_{\alpha\beta}.
}
\tag{14}
$$

第二项正来自局部截面 $s_\alpha$ 自身随着点 $x\in M$ 改变.它就是向量丛公式 (8) 中非齐次项的来源.

## 9. 两种联络如何对应

给定表示

$$
\rho:G\to GL(V),
$$

可从主丛构造伴随向量丛

$$
E=P\times_\rho V.
$$

主丛联络 $\theta$ 在 $E$ 上诱导一个向量丛联络.局部地,若 $A_\alpha=s_\alpha^*\theta$,则它写成

$$
d_Au_\alpha
=du_\alpha+\rho_*(A_\alpha)u_\alpha.
$$

因此

$$
\omega_\alpha=\rho_*(A_\alpha)
$$

就是前面向量丛公式中的联络矩阵.换句话说,

$$
\text{主丛上的全局联络}
\quad\Longrightarrow\quad
\text{任意伴随向量丛上的协变导数}.
$$

这也是 gauge theory 偏好主丛语言的原因:同一个主丛联络可以同时在许多不同表示对应的向量丛上诱导联络.

## 10. 两个应当记住的基本性质

### 10.1 联络的全体是仿射空间

设 $\theta$ 和 $\theta'$ 是同一主 $G$-丛上的两个联络形式,并令

$$
\eta=\theta'-\theta.
$$

对任意 $\xi\in\mathfrak g$,由 (12) 得

$$
\eta(\xi_P)
=\theta'(\xi_P)-\theta(\xi_P)
=\xi-\xi=0.
$$

因此 $\eta$ 在竖直方向上为零.又由 (13) 得

$$
R_g^*\eta
=\operatorname{Ad}_{g^{-1}}\eta.
$$

这样的 $\eta$ 恰好对应于伴随丛

$$
\operatorname{ad}P=P\times_{\operatorname{Ad}}\mathfrak g
$$

值的 $1$-形式.所以全体主丛联络不是向量空间,而是以

$$
\Omega^1(M;\operatorname{ad}P)
$$

为模型的仿射空间.同样,两个向量丛联络之差属于

$$
\Omega^1(M;\operatorname{End}E).
$$

### 10.2 平行移动与群作用相容

给定路径 $\gamma:[0,1]\to M$,水平提升给出纤维之间的映射

$$
\operatorname{PT}_\gamma:P_{\gamma(0)}\to P_{\gamma(1)}.
$$

由水平空间的等变性 (11),它满足

$$
\operatorname{PT}_\gamma(p\cdot g)
=\operatorname{PT}_\gamma(p)\cdot g.
$$

所以平行移动不是任意的纤维间双射,而是保持主丛结构的双射.通过一个表示 $\rho:G\to GL(V)$,它也在伴随向量丛上诱导通常的向量平行移动.

## 11. 五类具体例子

### 11.1 最简单例子:圆上的平凡 $U(1)$-主丛

**选择**:取

$$
M=S^1=\mathbb R/(2\pi\mathbb Z),
\qquad
P=S^1\times U(1).
$$

写 $U(1)$ 的元素为 $h=e^{i\varphi}$,并取实数 $\lambda$.在平凡化下定义联络形式

$$
\theta=h^{-1}dh+i\lambda\,dt.
$$

这里 $t$ 是圆周的角参数,$i\lambda\,dt$ 是底空间上的局部联络形式.

**验证**:

1. 对 $\xi=i a\in\mathfrak u(1)$,基本竖直向量满足 $h(t)=h e^{iat}$.因此

$$
h^{-1}\frac{d}{dt}\bigg|_{t=0}(he^{iat})=ia=\xi,
$$

而 $dt(\xi_P)=0$.故 $\theta(\xi_P)=\xi$.

2. $U(1)$ 交换,所以 $\operatorname{Ad}$ 为恒等.对常数 $k\in U(1)$,

$$
(hk)^{-1}d(hk)=k^{-1}h^{-1}(dh)k=h^{-1}dh.
$$

因此 $R_k^*\theta=\theta$.

**平行移动计算**:沿一圈路径 $\gamma(t)=t$,水平条件 $\theta(\dot{\widetilde\gamma})=0$ 给出

$$
h^{-1}\dot h+i\lambda=0,
$$

即

$$
\dot h=-i\lambda h.
$$

解为

$$
h(t)=h(0)e^{-i\lambda t}.
$$

一圈后的 holonomy 为

$$
h(2\pi)=h(0)e^{-2\pi i\lambda}.
$$

当 $\lambda\notin\mathbb Z$ 时,闭路平行移动不是恒等映射.这说明联络不仅规定无穷小的水平空间,还会产生可观测的整体平行移动.

### 11.2 非平凡例子:旋转标架使零局部表示变成 $J\,d\vartheta$

**选择**:令

$$
M=\mathbb R^2\setminus\{0\},
$$

并考虑平凡定向正交标架丛,结构群为 $SO(2)$.在笛卡尔正交标架下取标准欧氏联络,局部形式为

$$
A_0=0.
$$

改用极坐标旋转标架.令

$$
R(\vartheta)=
\begin{pmatrix}
\cos\vartheta&-\sin\vartheta\\
\sin\vartheta&\cos\vartheta
\end{pmatrix}.
$$

新截面满足 $s_\vartheta=s_0R(\vartheta)$.由 (14),

$$
A_\vartheta=R^{-1}dR.
$$

**计算**:

$$
dR=
\begin{pmatrix}
-\sin\vartheta&-\cos\vartheta\\
\cos\vartheta&-\sin\vartheta
\end{pmatrix}d\vartheta,
$$

$$
R^{-1}=R^T=
\begin{pmatrix}
\cos\vartheta&\sin\vartheta\\
-\sin\vartheta&\cos\vartheta
\end{pmatrix}.
$$

相乘得到

$$
A_\vartheta
=R^{-1}dR
=
\begin{pmatrix}
0&-1\\
1&0
\end{pmatrix}d\vartheta
=J\,d\vartheta.
$$

**结果**:$A_\vartheta\ne0$ 并不意味着联络改变了.这里的非零项完全来自局部标架随角度旋转.

### 11.3 边界例子:离散结构群

**选择**:令 $G$ 是离散李群,例如 $G=\{1,-1\}$.它的李代数为

$$
\mathfrak g=0.
$$

**为什么这是边界**:连续李群有非零的纤维切向量和相应的竖直方向.离散群的纤维是零维的,再退一步不存在更低维的李群方向.

**验证**:因为纤维是离散的,

$$
V_p=\ker d\pi_p=0.
$$

由分解 (10),只能取

$$
H_p=T_pP.
$$

联络形式只能是零形式

$$
\theta=0\in\Omega^1(P;0),
$$

**特殊行为**:这里没有无穷小 gauge 方向,也没有非零的局部 gauge potential.这说明主丛联络真正描述的是结构群的连续变化.

### 11.4 失败例子:两个条件各少一个都不行

**尝试 1:补空间不满足等变性**.

仍取 $P=\mathbb R\times U(1)$,用坐标 $(x,\varphi)$.定义

$$
H_{(x,e^{i\varphi})}
=\operatorname{span}\{\partial_x+\sin\varphi\,\partial_\varphi\}.
$$

它与竖直空间 $V=\operatorname{span}\{\partial_\varphi\}$ 的确互补.但右乘 $e^{i\alpha}$ 将它推到

$$
(dR_{e^{i\alpha}})H_{(x,e^{i\varphi})}
=\operatorname{span}\{\partial_x+\sin\varphi\,\partial_\varphi\},
$$

而新点处按定义应取

$$
H_{(x,e^{i(\varphi+\alpha)})}
=\operatorname{span}\{\partial_x+\sin(\varphi+\alpha)\,\partial_\varphi\}.
$$

取 $\varphi=0$ 和 $\alpha=\pi/2$,前者是 $\operatorname{span}\{\partial_x\}$,后者是 $\operatorname{span}\{\partial_x+\partial_\varphi\}$.两者不同.故 (11) 失败,它不是主丛联络.

**尝试 2:形式没有正确归一化竖直方向**.

在平凡 $U(1)$-主丛上取

$$
\widetilde\theta=2h^{-1}dh+i\,dx.
$$

对 $\xi=ia\in\mathfrak u(1)$,

$$
\widetilde\theta(\xi_P)=2ia\ne ia=\xi
$$

只要 $a\ne0$.因此 (12) 失败.虽然 $\widetilde\theta$ 的核仍给出某个补空间,它却不是该补空间对应的标准联络形式;若把它误当作联络形式,竖直向量与李代数元素的对应会被错误地放大两倍.

## 小结

应当区分四层对象:

- **向量丛 $E\to M$**:在每一点放一个向量空间.
- **向量丛联络 $d_A$ 或 $\nabla$**:比较不同纤维中的向量.
- **主丛 $P\to M$**:收集每个纤维中的所有可能标架.
- **主丛联络 $H$ 或 $\theta$**:全局地规定标架如何平行移动.

局部公式

$$
d_A=d+\omega_\alpha
$$

是主丛联络在局部截面和某个表示下的影子.它在换标架时出现的 $g^{-1}dg$ 项,不是缺陷,而是"局部标架随位置变化"的精确记录.

下一步最值得亲自计算的是:从 $s_\beta=s_\alpha g_{\alpha\beta}$ 出发,用联络形式的等变性推导 (14),并明确区分局部联络形式 $A_\alpha$ 与全局联络形式 $\theta$.

---

**参考.** John Douglas Moore, *Lecture Notes on Seiberg-Witten Invariants*, revised second edition, §1.3(向量丛联络的两个定义,局部表达及公式 (1.8)).
